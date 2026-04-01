import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchListings, SORT_OPTIONS } from "../../api/millionMiles";
import { formatKm, formatKrw, formatYear } from "../../utils/formatListing";
import styles from "./Catalog.module.css";

const DEFAULT_LIMIT = 24;

function ListingPlaceholder() {
  return <div className={styles.cardImagePlaceholder} aria-hidden />;
}

export function Catalog() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const sort = searchParams.get("sort") || "updated_desc";

  const [state, setState] = useState({
    status: "idle",
    items: [],
    total: 0,
    limit: DEFAULT_LIMIT,
    error: null,
  });

  const yearMin = searchParams.get("year_min") || "";
  const yearMax = searchParams.get("year_max") || "";

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: "loading", error: null }));
    try {
      const data = await fetchListings({
        page,
        limit: DEFAULT_LIMIT,
        sort,
        year_min: yearMin ? Number(yearMin) : undefined,
        year_max: yearMax ? Number(yearMax) : undefined,
      });
      setState({
        status: "ready",
        items: data.items,
        total: data.total,
        limit: data.limit,
        error: null,
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        status: "error",
        error: e?.response?.data?.detail ?? e?.message ?? "Ошибка загрузки",
      }));
    }
  }, [page, sort, yearMin, yearMax]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = useMemo(() => {
    if (!state.total || !state.limit) return 1;
    return Math.max(1, Math.ceil(state.total / state.limit));
  }, [state.total, state.limit]);

  const setPage = (next) => {
    const p = new URLSearchParams(searchParams);
    p.set("page", String(next));
    setSearchParams(p, { replace: true });
  };

  const setSort = (value) => {
    const p = new URLSearchParams(searchParams);
    p.set("sort", value);
    p.set("page", "1");
    setSearchParams(p, { replace: true });
  };

  const applyYearFilters = (event) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const p = new URLSearchParams(searchParams);
    const ymin = fd.get("year_min");
    const ymax = fd.get("year_max");
    if (ymin) p.set("year_min", String(ymin));
    else p.delete("year_min");
    if (ymax) p.set("year_max", String(ymax));
    else p.delete("year_max");
    p.set("page", "1");
    setSearchParams(p, { replace: true });
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="Заголовок каталога">
        <div className={styles.heroInner}>
          <div>
            <p className={styles.heroEyebrow}>Подбор автомобилей</p>
            <h1 className={styles.heroTitle}>Найдите свой автомобиль</h1>
            <p className={styles.heroSubtitle}>
              Актуальные объявления: фото, год, пробег и цена в вонах (KRW).
            </p>
          </div>
          {state.status === "ready" && (
            <div className={styles.heroStat}>
              <span className={styles.heroStatValue}>
                {new Intl.NumberFormat("ru-RU").format(state.total)}
              </span>
              <span className={styles.heroStatLabel}>объявлений</span>
            </div>
          )}
        </div>
      </section>

      <div className={styles.toolbar}>
        <form className={styles.filters} onSubmit={applyYearFilters}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Год от</span>
            <input
              className={styles.input}
              name="year_min"
              type="number"
              inputMode="numeric"
              placeholder="2015"
              defaultValue={yearMin}
              min={1980}
              max={2035}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>до</span>
            <input
              className={styles.input}
              name="year_max"
              type="number"
              inputMode="numeric"
              placeholder="2024"
              defaultValue={yearMax}
              min={1980}
              max={2035}
            />
          </label>
          <button type="submit" className={styles.buttonSecondary}>
            Применить
          </button>
        </form>

        <label className={styles.sort}>
          <span className={styles.sortLabel}>Сортировка</span>
          <select
            className={styles.select}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {state.status === "error" && (
        <div className={styles.bannerError} role="alert">
          {typeof state.error === "string"
            ? state.error
            : "Не удалось загрузить каталог. Проверьте API и CORS."}
          <button type="button" className={styles.linkButton} onClick={load}>
            Повторить
          </button>
        </div>
      )}

      {state.status === "loading" && (
        <div className={styles.grid} aria-busy="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <article key={i} className={`${styles.card} ${styles.cardSkeleton}`}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonLineShort} />
            </article>
          ))}
        </div>
      )}

      {state.status === "ready" && state.items.length === 0 && (
        <p className={styles.empty}>По выбранным фильтрам объявлений нет.</p>
      )}

      {state.status === "ready" && state.items.length > 0 && (
        <>
          <div className={styles.grid}>
            {state.items.map((item) => (
              <article key={item.id} className={styles.card}>
                <div className={styles.cardImageWrap}>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt=""
                      className={styles.cardImage}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <ListingPlaceholder />
                  )}
                </div>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <dl className={styles.meta}>
                    <div className={styles.metaRow}>
                      <dt className={styles.metaDt}>Год</dt>
                      <dd className={styles.metaDd}>{formatYear(item.year)}</dd>
                    </div>
                    <div className={styles.metaRow}>
                      <dt className={styles.metaDt}>Пробег</dt>
                      <dd className={styles.metaDd}>{formatKm(item.mileageKm)}</dd>
                    </div>
                  </dl>
                  <div className={styles.price}>{formatKrw(item.priceKrw)}</div>
                  <button
                    type="button"
                    className={styles.buttonPrimary}
                    onClick={() => navigate(`/listing/${item.id}`)}
                  >
                    Подробнее
                  </button>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Страницы">
              <button
                type="button"
                className={styles.pageButton}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Назад
              </button>
              <span className={styles.pageInfo}>
                Страница {page} из {totalPages}
              </span>
              <button
                type="button"
                className={styles.pageButton}
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Вперёд
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
