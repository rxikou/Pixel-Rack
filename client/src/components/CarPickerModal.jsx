import PropTypes from 'prop-types'
import Modal from './Modal'
import Button from './Button'
import CarSprite from './CarSprite'

function CarPickerModal({ cars, placedCarIds, slotNumber, canClear, onPick, onClear, onAdd, onClose }) {
  return (
    <Modal
      title={`Bay ${slotNumber}: choose a car`}
      onClose={onClose}
      width="42rem"
      footer={
        canClear ? (
          <Button variant="danger" size="sm" onClick={onClear} className="w-full">
            Clear this bay
          </Button>
        ) : null
      }
    >
      {cars.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <p className="text-sm text-fg-muted">
            There are no cars in your collection yet. Add one and it can be parked here.
          </p>
          <Button variant="sun" onClick={onAdd}>
            Add a car
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cars.map((car) => {
            const placed = placedCarIds.includes(car.id)
            return (
              <li key={car.id}>
                <button
                  type="button"
                  onClick={() => onPick(car)}
                  className="px-inset group flex w-full cursor-pointer flex-col p-2 text-left hover:brightness-125"
                >
                  <CarSprite
                    car={car}
                    className="h-16 w-full transition-transform duration-200 group-hover:-translate-y-1 sm:h-20"
                  />
                  <span className="mt-2 truncate font-pixel text-xl uppercase leading-none text-fg">
                    {car.name}
                  </span>
                  <span className={`truncate text-[11px] ${placed ? 'text-rack' : 'text-fg-dim'}`}>
                    {placed ? 'Parked here: picking it moves it' : (car.series ?? 'Uncategorized')}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}

CarPickerModal.propTypes = {
  cars: PropTypes.array.isRequired,
  placedCarIds: PropTypes.arrayOf(PropTypes.string).isRequired,
  slotNumber: PropTypes.number.isRequired,
  canClear: PropTypes.bool,
  onPick: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}

export default CarPickerModal
