import { Circles } from "@/components/circles/Circles";
import { getPeople } from "@/lib/fetches/getPeople";
import { getCircles } from "@/lib/fetches/getCircles";

const page = async () => {
  const [circles, people] = await Promise.all([getCircles(), getPeople()]);
  return (
    <main className="mx-auto w-full max-w-280 px-4 py-6 sm:px-6 lg:py-8">
      <Circles people={people} circles={circles} />
    </main>
  );
};

export default page;
