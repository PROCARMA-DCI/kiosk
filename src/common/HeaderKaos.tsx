"use client";

import { fetchPostObj } from "@/action/function";
import { KaosContext } from "@/app/(kiosk)/layout";
import LayoutSkeleton from "@/components/loader/LayoutSkeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  Haze,
  Snowflake,
  Sun,
  Tornado,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { JSX, useContext, useEffect } from "react";
import Clock from "react-live-clock";
import ShowImageHandle from "./ShowImageHandle";

const weatherIcons: { [key: string]: JSX.Element } = {
  clear: <Sun />,
  cloud: <Cloud />,
  rain: <CloudRain />,
  drizzle: <CloudDrizzle />,
  thunderstorm: <CloudLightning />,
  snow: <Snowflake />,
  mist: <CloudFog />,
  fog: <CloudFog />,
  haze: <Haze />,
  smoke: <CloudFog />,
  sand: <CloudFog />,
  tornado: <Tornado />,
};

function convertTemperature(tempStr: string): string {
  // Extract number from string (e.g. "9.67 °C" → 9.67)
  const celsius = parseFloat(tempStr);

  if (isNaN(celsius)) return "Invalid";

  // Convert to Fahrenheit
  const fahrenheit = (celsius * 9) / 5 + 32;

  // Return nicely formatted
  return `${fahrenheit.toFixed(1)} °F`;
}
export function HeaderKaos() {
  const {
    dealer_id,
    selectedScreen,
    bannerData,
    setDealerModel,
    setGlobalLoading: setLoading,
    globalLoading: loading,
    todayWeather,
    setTodayWeather,
  }: any = useContext(KaosContext);
  const pathname = usePathname();
  const router = useRouter();
  const today = new Date();
  const month = today.toLocaleString("default", { month: "long" });
  const date = today.getDate();

  const fetchBanner = async (dealer_id: string) => {
    const response = await fetchPostObj({
      api: "/dealerWeatherDetail",
      method: "POST",
      isValue: true,
      showErrorToast: true,
      setLoading,
      data: { dealer_id, screen_number: selectedScreen?.screen_number },
    });
    if (response.success == 1) {
      const todayWeather = response?.data;
      setTodayWeather(todayWeather);
    }
  };
  function getWeatherIcon(description?: string) {
    if (!description) return <Sun />; // default

    const desc = description.toLowerCase();
    for (const key in weatherIcons) {
      if (desc.includes(key)) {
        return weatherIcons[key];
      }
    }

    return <Sun />; // fallback
  }
  const weatherIcon = getWeatherIcon(todayWeather?.current?.description);
  useEffect(() => {
    if (!dealer_id || !selectedScreen) return;
    fetchBanner(dealer_id);
  }, [dealer_id, selectedScreen]);
  if (loading) return <LayoutSkeleton header={true} />;

  const homeRoute = () => {
    router.push("/");
  };

  return (
    <div>
      <div
        className={`w-full flex items-center  h-[131px] shadow-lg  bg-cover bg-center bg-no-repeat text-white`}
        // style={{ backgroundImage: `url(${bannerData?.topBanner})` }}
        style={
          bannerData?.heroBackgroundType?.toLowerCase() === "image"
            ? {
                backgroundImage: `url(${bannerData?.topBanner})`,
              }
            : bannerData?.heroBackgroundType?.toLowerCase() === "gradient"
              ? {
                  background: `
                linear-gradient(to right, ${bannerData?.startGradient}, ${bannerData?.endGradient}),
                -webkit-linear-gradient(left, ${bannerData?.startGradient}, ${bannerData?.endGradient})
          `,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundBlendMode: "overlay",
                }
              : {}
        }
      >
        <div className="w-full flex items-center justify-between">
          <div
            className="relative pl-8 p-3"
            onClick={homeRoute}
            onDoubleClick={() => setDealerModel(true)}
          >
            <ShowImageHandle
              src={bannerData?.dealerLogo}
              alt={bannerData?.logoImgTone}
              className={"max-h-[90.39px] max-w-[121.58px] bg-cover"}
              height={150}
              width={150}
            />
            {/* <div
              className="absolute rounded-r-[200px] left-0 inset-0 pointer-events-none transition-opacity duration-500"
              style={{
                backgroundColor: "#FFFFFF52",
              }}
            /> */}
          </div>
          {pathname === "/" && (
            <h1 className="text-[50px]" style={{ fontWeight: "200" }}>
              {bannerData?.mainHeading}
            </h1>
          )}
          {/* {weatherIcon} */}
          {/* Right - Weather box */}
          <div className="flex  items-center gap-3 justify-center bg-[#ffffff22] rounded-2xl rounded-r-none px-5  backdrop-blur-md">
            <WeatherBox todayWeather={todayWeather} weatherIcon={weatherIcon} />
            <div className="flex flex-col items-center p-1">
              <Clock format={"hh:mm A"} ticking={true} />
              <div className="flex  items-center gap-1">
                <p className="text-xl font-semibold ">{month?.slice(0, 3)}</p>
                <p className="text-xl font-bold leading-none">{date}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeatherBox({ todayWeather, weatherIcon }: any) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="flex items-center gap-2 cursor-pointer select-none active:[transform:scale(0.95)] transition-transform">
          {weatherIcon}
          <div className="flex flex-col items-center">
            <p className="text-sm font-medium">
              {convertTemperature(
                todayWeather?.current?.temperature ?? "12 °C",
              )}
            </p>
            <p className="text-sm opacity-80">
              {todayWeather?.current?.humidity ?? "20%"}
            </p>
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="center"
        className="bg-black/80 text-white px-4 py-3 rounded-xl shadow-md border-none w-auto text-center"
      >
        <p className="text-sm font-medium">
          {todayWeather?.city ?? "Unknown City"}
        </p>
        <p className="text-xs opacity-80 mt-1">{todayWeather?.zip ?? "N/A"}</p>
      </PopoverContent>
    </Popover>
  );
}
