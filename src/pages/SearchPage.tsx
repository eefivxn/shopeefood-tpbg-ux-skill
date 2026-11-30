import { useSearchParams } from 'react-router-dom';
import { useAppState } from '../app/AppStateProvider';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FilterSortBar } from '../components/FilterSortBar';
import { RestaurantCard } from '../components/RestaurantCard';
import { SearchField } from '../components/SearchField';
import { filterAndSortRestaurants } from '../lib/discovery';

export function SearchPage(): JSX.Element {
  const { state, dispatch } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentQuery = searchParams.get('q') ?? '';

  const handleQueryChange = (val: string) => {
    if (val.length > 0) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleClear = () => {
    setSearchParams({}, { replace: true });
  };

  const discovery = filterAndSortRestaurants({
    query: currentQuery,
    budget: state.budget,
    spentToday: state.spentToday,
    budgetFilterOn: state.budgetFilterOn,
    sortMode: state.sortMode,
  });

  const resultCountText =
    currentQuery.trim().length > 0
      ? discovery.length + " hasil untuk '" + currentQuery + "'"
      : discovery.length + ' restoran tersedia';

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Pencarian</h1>

      <SearchField
        value={currentQuery}
        onChange={handleQueryChange}
        onClear={handleClear}
        placeholder="Cari nama restoran atau kategori..."
      />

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
          variant="search"
          query={currentQuery}
          actions={
            currentQuery.length > 0 ? (
              <Button variant="secondary" size="md" onClick={handleClear}>
                Hapus kata kunci
              </Button>
            ) : undefined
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
