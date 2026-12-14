import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { admissionHeader, hasSession } from "./access";
import Experience from "./experience";
import { story } from "./story";

export default async function Home({ searchParams }: { searchParams: Promise<{ arrival?: string }> }) {
  const admission = (await headers()).get(admissionHeader);
  if (!hasSession(admission, "entry")) redirect("/enter");
  const fromGarden = (await searchParams).arrival === "petals";
  return <Experience story={story} fromGarden={fromGarden} />;
}
