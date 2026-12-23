import { useTranslation } from "react-i18next";

interface LoadingProps {
  error?: string | null;
}

function Loading({ error }: LoadingProps) {
  const { t } = useTranslation();
  return (
    <div>
      {error ? <p className="error">{error}</p> : <p>{t("loading")}...</p>}
    </div>
  );
}

export default Loading;
