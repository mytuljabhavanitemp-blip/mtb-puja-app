import { Hero } from "@/components/home/Hero";
import { PujaList } from "@/components/home/PujaList";
import { NoticeMarquee } from "@/components/home/NoticeMarquee";
import { UpcomingGroupPujas } from "@/components/home/UpcomingGroupPujas";
import { getAllPujasAction } from "@/actions/pujas";
import { getSiteSettingsAction } from "@/actions/settings";
import { MaintenanceScreen } from "@/components/MaintenanceScreen";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const settings = await getSiteSettingsAction();
  if (settings.isMaintenanceMode) {
    return <MaintenanceScreen />;
  }

  const pujas = await getAllPujasAction();

  return (
    <>
      <Hero />
      <NoticeMarquee 
        show={settings.showNotice ?? false} 
        text={settings.noticeText || ''} 
        text2={settings.noticeText2 || ''}
      />
      <UpcomingGroupPujas />
      <PujaList pujas={pujas} />
    </>
  );
}
