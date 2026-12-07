import type {
  AuditLog,
  Collection,
  Customer,
  Finish,
  Product,
  PublicSettings,
  Quote
} from '#shared/domain/types'

export interface LinoaDatabase {
  collections: Collection[]
  finishes: Finish[]
  products: Product[]
  quotes: Quote[]
  customers: Customer[]
  auditLogs: AuditLog[]
  settings: PublicSettings
}

const SEED_TIME = '2026-12-04T12:00:00.000Z'

/**
 * Datos iniciales claramente identificados como DEMO / REFERENCIA CONCEPTUAL.
 * No representan stock real ni precios finales confirmados.
 */
export function createDemoSeed(): LinoaDatabase {
  const collections: Collection[] = [
    {
      id: 'work',
      slug: 'work',
      name: 'LINOA Work',
      subtitle: 'Escritorios',
      description: 'Escritorios y estaciones de trabajo de líneas limpias para concentrarte y crear.',
      coverImage: '/images/work.webp',
      sortOrder: 1,
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'beauty',
      slug: 'beauty',
      name: 'LINOA Beauty',
      subtitle: 'Tocadores y vanity',
      description: 'Tu rincón favorito, funcional y elegante, con espejo y organización integrada.',
      coverImage: '/images/beauty.webp',
      sortOrder: 2,
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'living',
      slug: 'living',
      name: 'LINOA Living',
      subtitle: 'Organización',
      description: 'Estanterías, libreras y organizadores visuales para mantener el orden con calidez.',
      coverImage: '/images/living.webp',
      sortOrder: 3,
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    }
  ]

  const finishes: Finish[] = [
    {
      id: 'blanco',
      name: 'Blanco',
      colorHex: '#F5F3EE',
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'roble',
      name: 'Roble',
      colorHex: '#C4A47E',
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'nogal',
      name: 'Nogal',
      colorHex: '#65452E',
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'arena',
      name: 'Arena',
      colorHex: '#D8CABB',
      active: true,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    }
  ]

  const products: Product[] = [
    {
      id: 'demo-escritorio-minimal',
      sku: 'DEMO-WRK-001',
      slug: 'escritorio-minimal-demo',
      name: 'Escritorio Minimal (Referencia Demo)',
      collectionId: 'work',
      description:
        'Referencia conceptual de escritorio de melamina con líneas limpias, superficie amplia y entrepaños laterales para organizar tus esenciales de trabajo.',
      material: 'Melamina',
      thicknessMm: null,
      dimensionsCm: { width: null, height: null, depth: null },
      images: [
        {
          id: 'img-wrk-1',
          url: '/images/work.webp',
          alt: 'Escritorio minimalista blanco de melamina en ambiente cálido (referencia conceptual)',
          width: 1200,
          height: 1000,
          sortOrder: 0,
          approved: true,
          conceptual: true
        },
        {
          id: 'img-wrk-2',
          url: '/images/desk.webp',
          alt: 'Vista general del escritorio minimalista con entrepaños laterales',
          width: 1200,
          height: 1000,
          sortOrder: 1,
          approved: true,
          conceptual: true
        },
        {
          id: 'img-wrk-3',
          url: '/images/detail.webp',
          alt: 'Detalle de superficie y entrepaño en acabado claro',
          width: 1200,
          height: 1000,
          sortOrder: 2,
          approved: true,
          conceptual: true
        }
      ],
      finishIds: ['blanco', 'roble', 'arena'],
      customizationRules: {
        enabled: true,
        allowShelfSide: true,
        limits: null
      },
      priceMinor: null,
      availability: 'consultar',
      stockQty: null,
      tags: ['escritorio', 'oficina', 'estudio', 'demo'],
      status: 'published',
      featured: true,
      isDemo: true,
      viewsCount: 0,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'demo-tocador-luz',
      sku: 'DEMO-BTY-001',
      slug: 'tocador-vanity-demo',
      name: 'Tocador Vanity (Referencia Demo)',
      collectionId: 'beauty',
      description:
        'Referencia conceptual de tocador vanity de melamina pensado para tu rutina diaria, con espacio para espejo iluminado y repisas laterales.',
      material: 'Melamina',
      thicknessMm: null,
      dimensionsCm: { width: null, height: null, depth: null },
      images: [
        {
          id: 'img-bty-1',
          url: '/images/beauty.webp',
          alt: 'Tocador vanity blanco con espejo e iluminación cálida (referencia conceptual)',
          width: 1200,
          height: 1000,
          sortOrder: 0,
          approved: true,
          conceptual: true
        },
        {
          id: 'img-bty-2',
          url: '/images/vanity.webp',
          alt: 'Vista frontal de tocador vanity con compartimentos laterales',
          width: 1200,
          height: 1000,
          sortOrder: 1,
          approved: true,
          conceptual: true
        }
      ],
      finishIds: ['blanco', 'arena'],
      customizationRules: {
        enabled: true,
        allowShelfSide: true,
        limits: null
      },
      priceMinor: null,
      availability: 'consultar',
      stockQty: null,
      tags: ['tocador', 'vanity', 'espejo', 'demo'],
      status: 'published',
      featured: true,
      isDemo: true,
      viewsCount: 0,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'demo-organizador-modular',
      sku: 'DEMO-LVG-001',
      slug: 'organizador-modular-demo',
      name: 'Organizador Modular (Referencia Demo)',
      collectionId: 'living',
      description:
        'Referencia conceptual de organizador modular de seis compartimentos abiertos para mantener el orden y aportar calidez a cualquier ambiente.',
      material: 'Melamina',
      thicknessMm: null,
      dimensionsCm: { width: null, height: null, depth: null },
      images: [
        {
          id: 'img-lvg-1',
          url: '/images/living.webp',
          alt: 'Organizador modular blanco de seis espacios (referencia conceptual)',
          width: 1200,
          height: 1000,
          sortOrder: 0,
          approved: true,
          conceptual: true
        },
        {
          id: 'img-lvg-2',
          url: '/images/detail.webp',
          alt: 'Detalle de acabado de melamina en tonos claros',
          width: 1200,
          height: 1000,
          sortOrder: 1,
          approved: true,
          conceptual: true
        }
      ],
      finishIds: ['blanco', 'roble', 'nogal', 'arena'],
      customizationRules: {
        enabled: true,
        allowShelfSide: false,
        limits: null
      },
      priceMinor: null,
      availability: 'consultar',
      stockQty: null,
      tags: ['estanteria', 'organizador', 'living', 'demo'],
      status: 'published',
      featured: true,
      isDemo: true,
      viewsCount: 0,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    },
    {
      id: 'demo-borrador-interno',
      sku: 'DEMO-WRK-DRAFT',
      slug: 'escritorio-esquinero-borrador',
      name: 'Escritorio Esquinero (Borrador Interno)',
      collectionId: 'work',
      description:
        'Modelo en borrador para pruebas de visibilidad administrativa. No debe aparecer nunca en el catálogo público.',
      material: 'Melamina',
      thicknessMm: 15,
      dimensionsCm: { width: 140, height: 75, depth: 120 },
      images: [
        {
          id: 'img-draft-1',
          url: '/images/desk.webp',
          alt: 'Borrador interno de escritorio esquinero',
          sortOrder: 0,
          approved: false,
          conceptual: true
        }
      ],
      finishIds: ['blanco', 'nogal'],
      customizationRules: {
        enabled: true,
        allowShelfSide: true,
        limits: {
          minWidthCm: 100,
          maxWidthCm: 180,
          minHeightCm: 70,
          maxHeightCm: 82,
          minDepthCm: 50,
          maxDepthCm: 140,
          stepCm: 5
        }
      },
      priceMinor: 185000,
      availability: 'bajo_pedido',
      stockQty: null,
      tags: ['borrador', 'interno'],
      status: 'draft',
      featured: false,
      isDemo: true,
      viewsCount: 0,
      createdAt: SEED_TIME,
      updatedAt: SEED_TIME
    }
  ]

  const settings: PublicSettings = {
    whatsappPhone: '50252304656',
    email: '',
    instagramUrl: '',
    facebookUrl: '',
    locationLabel: 'Jalapa, Guatemala',
    heroTitle: 'Espacios que inspiran.',
    heroIntro:
      'Muebles de melamina con diseño minimalista, elegante y funcional para transformar tus espacios.',
    deliveryConditions:
      'Cobertura, plazos y condiciones de entrega pendientes de confirmación comercial con nuestro equipo.',
    currency: 'GTQ',
    policiesStatus: 'draft'
  }

  return {
    collections,
    finishes,
    products,
    quotes: [],
    customers: [],
    auditLogs: [],
    settings
  }
}
