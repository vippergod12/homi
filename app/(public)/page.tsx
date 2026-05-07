import { getHomeBundle } from "@/lib/data";
import Hero from "@/components/home/Hero";
import Marquee from "@/components/home/Marquee";
import DistrictsBento from "@/components/home/DistrictsBento";
import FeaturedApartments from "@/components/home/FeaturedApartments";
import Process from "@/components/home/Process";
import Story from "@/components/home/Story";
import Testimonials from "@/components/home/Testimonials";
import BigCTA from "@/components/home/BigCTA";

export const revalidate = 60;

async function safeHomeBundle() {
  try {
    return await getHomeBundle();
  } catch {
    return { hero: [], featured: [], districts: [], latest: [] };
  }
}

export default async function HomePage() {
  const { hero, featured, districts, latest } = await safeHomeBundle();
  const heroList = hero.length ? hero : featured.slice(0, 2);

  return (
    <>
      <Hero hero={heroList} />
      <Marquee />
      <DistrictsBento districts={districts} />
      <FeaturedApartments
        apartments={featured.length ? featured : latest}
        title="Căn hộ được yêu thích"
        subtitle="Những căn được khách book nhanh nhất tháng này — full nội thất, view đẹp, sẵn sàng dọn vào."
        eyebrow="Bộ sưu tập tuyển chọn"
      />
      <Process />
      <Story />
      <FeaturedApartments
        apartments={latest}
        title="Mới về hệ thống"
        subtitle="Các căn hộ vừa được HOMI xác minh và mở cho thuê trong tuần này."
        eyebrow="Vừa cập nhật"
      />
      <Testimonials />
      <BigCTA />
    </>
  );
}
