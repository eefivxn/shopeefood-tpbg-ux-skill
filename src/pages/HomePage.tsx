import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../app/AppStateProvider';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FilterSortBar } from '../components/FilterSortBar';
import { NoticeBanner } from '../components/NoticeBanner';
import { RestaurantCard } from '../components/RestaurantCard';
import { SearchField } from '../components/SearchField';
import { filterAndSortRestaurants } from '../lib/discovery';

export function HomePage(): JSX.Element {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = () => {
    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      navigate('/cari?q=' + encodeURIComponent(trimmed));
    } else {
      navigate('/cari');
    }
  };

  const discovery = filterAndSortRestaurants({
    query: '',
    budget: state.budget,
    spentToday: state.spentToday,
    budgetFilterOn: state.budgetFilterOn,
    sortMode: state.sortMode,
  });

  const resultCountText = discovery.length + ' restoran tersedia';

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Restoran</h1>

      <SearchField
        value={searchQuery}
        onChange={setSearchQuery}
        onSubmit={handleSearchSubmit}
        placeholder="Cari nama restoran atau kategori..."
      />

      {state.budget === null && (
        <NoticeBanner variant="brand">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-orange-950">
              Atur budget harianmu agar kami bisa menilai restoran yang sesuai.
            </p>
            <Button
              variant="primary"
              size="md"
              className="shrink-0"
              onClick={() => {
                dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
              }}
            >
              Atur budget
            </Button>
          </div>
        </NoticeBanner>
      )}

      <FilterSortBar
        budgetFilterOn={state.budgetFilterOn}
        onBudgetFilterChange={(on) => {
          dispatch({ type: 'BUDGET_FILTER_SET', on });
        }}
        budgetIsSet={state.budget !== null}
        sortMode={state.sortMode}
        onSortChange={(mode) => {
          dispatch({ type: 'SORT_SET', mode });
        }}
        resultCountText={resultCountText}
      />

      {discovery.length === 0 ? (
        <EmptyState
          variant="budget-filter"
          actions={
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  dispatch({ type: 'BUDGET_FILTER_SET', on: false });
                }}
              >
                Matikan filter
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
                }}
              >
                Atur budget
              </Button>
            </div>
          }
        />
      ) : (
        <ul className="space-y-3">
          {discovery.map(({ restaurant, estimate, evaluation }) => (
            <li key={restaurant.id}>
              <RestaurantCard
                restaurant={restaurant}
                estimate={estimate}
                status={evaluation !== null ? evaluation.status : null}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
