import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchListingById } from "../../api/millionMiles";
import { formatKm, formatKrw, formatYear } from "../../utils/formatListing";
import styles from "./ListingPage.module.css";

export function ListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const listingId = Number(id);

  const [state, setState] = useState({
    status: "idle",
    data: null,
    error: null,
  });
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    if (!Number.isFinite(listingId)) {
      setState({ status: "error", data: null, error: "Некорректный идентификатор" });
      return;
    }

    let cancelled = false;
    (async () => {
      setState({ status: "loading", data: null, error: null });
      setActiveImage(null);
      try {
        const data = await fetchListingById(listingId);
        if (cancelled) return;
        if (!data) {
          setState({ status: "error", data: null, error: "Объявление не найдено" });
          return;
        }
        const first = data.images?.[0] ?? data.imageUrl ?? null;
        setActiveImage(first);
        setState({ status: "ready", data, error: null });
      } catch (e) {
        if (cancelled) return;
        const status = e?.response?.status;
        const detail = e?.response?.data?.detail;
        setState({
          status: "error",
          data: null,
          error:
            status === 404
              ? "Объявление не найдено"
              : detail ?? e?.message ?? "Ошибка загрузки",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const thumbs = useMemo(() => {
    if (state.status !== "ready" || !state.data) return [];
    const list = state.data.images?.length ? state.data.images : [];
    if (list.length) return list;
    return state.data.imageUrl ? [state.data.imageUrl] : [];
  }, [state]);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <div className={styles.page}>
        <div className={styles.skeletonHero} aria-busy="true" />
        <div className={styles.skeletonBlock} />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className={styles.page}>
        <div className={styles.bannerError} role="alert">
          {state.error}
        </div>
        <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
          ← Назад
        </button>
        <Link to="/" className={styles.homeLink}>
          В каталог
        </Link>
      </div>
    );
  }

  const { data } = state;
  const mainImage = activeImage ?? thumbs[0] ?? null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
          ← Назад
        </button>
        <Link to="/" className={styles.breadcrumb}>
          Каталог
        </Link>
      </div>

      <div className={styles.layout}>
        <div className={styles.media}>
          <div className={styles.mainImageWrap}>
            {mainImage ? (
              <img
                src={mainImage}
                alt=""
                className={styles.mainImage}
                decoding="async"
              />
            ) : (
              <div className={styles.imagePlaceholder} aria-hidden />
            )}
          </div>
          {thumbs.length > 1 && (
            <div className={styles.thumbs} role="list">
              {thumbs.map((src) => (
                <button
                  type="button"
                  key={src}
                  className={`${styles.thumb} ${src === mainImage ? styles.thumbActive : ""}`}
                  onClick={() => setActiveImage(src)}
                  aria-pressed={src === mainImage}
                >
                  <img src={src} alt="" className={styles.thumbImg} loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.panel}>
          <h1 className={styles.title}>{data.title}</h1>
          <div className={styles.price}>{formatKrw(data.priceKrw)}</div>

          <dl className={styles.specs}>
            <div className={styles.specRow}>
              <dt>Год</dt>
              <dd>{formatYear(data.year)}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Пробег</dt>
              <dd>{formatKm(data.mileageKm)}</dd>
            </div>
          </dl>

          {data.description && (
            <div className={styles.description}>
              <h2 className={styles.sectionTitle}>Описание</h2>
              <p className={styles.descriptionText}>{data.description}</p>
            </div>
          )}

          <button
            type="button"
            className={styles.cta}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Связаться
          </button>
        </div>
      </div>
    </div>
  );
}
