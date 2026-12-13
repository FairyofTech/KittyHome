import './CatFilters.css'

function CatFilters({ filters, breeds, customAgeLabel, disabled, onChange, onClear }) {
  function update(event) {
    onChange({ ...filters, [event.target.name]: event.target.value })
  }

  return (
    <form className="cat-filters" onSubmit={(event) => event.preventDefault()} aria-label="Buscar y filtrar gatitos">
      <fieldset disabled={disabled}>
        <div className="cat-filter-field cat-filter-search">
          <label htmlFor="cat-search">Buscá por nombre</label>
          <input id="cat-search" name="name" type="search" placeholder="Por ejemplo, Milo" value={filters.name} onChange={update} />
        </div>
        <div className="cat-filter-field">
          <label htmlFor="cat-age">Edad</label>
          <select id="cat-age" name="age" value={filters.age} onChange={update}>
            <option value="">Todas las edades</option>
            <option value="young">0 a 6 meses</option>
            <option value="middle">7 a 12 meses</option>
            <option value="older">Más de 12 meses</option>
            {filters.age === 'custom' && <option value="custom">{customAgeLabel}</option>}
          </select>
        </div>
        <div className="cat-filter-field">
          <label htmlFor="cat-sex">Sexo</label>
          <select id="cat-sex" name="sex" value={filters.sex} onChange={update}>
            <option value="">Todos</option>
            <option value="MALE">Macho</option>
            <option value="FEMALE">Hembra</option>
          </select>
        </div>
        <div className="cat-filter-field">
          <label htmlFor="cat-breed">Raza</label>
          <select id="cat-breed" name="breed" value={filters.breed} onChange={update}>
            <option value="">Todas las razas</option>
            {breeds.map((breed) => <option key={breed} value={breed.toLowerCase() === filters.breed.toLowerCase() ? filters.breed : breed}>{breed}</option>)}
            {filters.breed && !breeds.some((breed) => breed.toLowerCase() === filters.breed.toLowerCase()) && <option value={filters.breed}>{filters.breed}</option>}
          </select>
        </div>
        <button className="cat-filter-clear" type="button" onClick={onClear} disabled={!Object.values(filters).some(Boolean)}>Limpiar filtros</button>
      </fieldset>
    </form>
  )
}

export default CatFilters
