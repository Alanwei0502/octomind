'use client'

import { SERVICES } from '@/content/services'
import { PixelIcon } from './PixelIcon'
import { useWorld } from './WorldProvider'

export function ServicePicker() {
  const { selectedService, pickService } = useWorld()
  const { name, description, suitedFor } = SERVICES[selectedService]
  return (
    <>
      <div className="service-slots" role="group" aria-label="服務項目">
        {SERVICES.map((service, index) => (
          <button
            key={service.name}
            type="button"
            aria-pressed={index === selectedService}
            onClick={() => pickService(index)}
          >
            <PixelIcon icon={service.icon} color={service.color} />
            {service.name}
          </button>
        ))}
      </div>
      <div className="service-detail">
        <h3>{name}</h3>
        <p>{description}</p>
        <p className="suited-for">
          <strong>適合</strong>
          {suitedFor}
        </p>
      </div>
    </>
  )
}
