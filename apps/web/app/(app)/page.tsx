import { connection } from "next/server";
import { Calendar } from "@/components/calendar/Calendar";
import { getPeople } from "@/lib/fetches/getPeople";
import { getCircles } from "@/lib/fetches/getCircles";



// Calendar works out "today" while rendering, so render per request rather
// than freezing the build date into a static page.
export default async function Home() {
  await connection();
  const [circles, people] = await Promise.all([getCircles(), getPeople()]);
  return (
    <main className="mx-auto w-full max-w-280 px-4 py-6 sm:px-6 lg:py-8">
      <Calendar people={people} circles={circles} />
    </main>
  );
}


