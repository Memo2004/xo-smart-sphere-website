import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="container-x section-y">
      <h1 className="h1">{t("title")}</h1>
      <p className="lead prose-measure mt-4">{t("text")}</p>
      <Link href="/" className="btn btn-primary mt-8">
        {t("back")}
      </Link>
    </section>
  );
}
