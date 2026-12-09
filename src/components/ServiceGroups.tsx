import { getTranslations } from "next-intl/server";
import { serviceGroups, servicesInGroup } from "@/data/services";
import { ServiceCard } from "./ServiceCard";

type Props = {
  /** Heading level of the group titles; card titles go one level deeper. */
  groupHeading: "h2" | "h3";
};

export async function ServiceGroups({ groupHeading: GroupHeading }: Props) {
  const t = await getTranslations("groups");
  const cardHeading = GroupHeading === "h2" ? "h3" : "h4";

  return (
    <div className="flex flex-col gap-12 md:gap-14">
      {serviceGroups.map((group) => (
        <section key={group} aria-labelledby={`group-${group}`}>
          <GroupHeading id={`group-${group}`} className={GroupHeading === "h2" ? "h2 mb-6" : "h3 mb-5 text-[1.375rem] md:text-2xl"}>
            {t(group)}
          </GroupHeading>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {servicesInGroup(group).map((service) => (
              <li key={service.slug}>
                <ServiceCard service={service} headingLevel={cardHeading} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
