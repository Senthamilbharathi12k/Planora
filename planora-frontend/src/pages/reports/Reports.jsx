
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  MapPin,
  Wallet,
  Ruler,
  Sofa,
  FileText,
  Printer,
  CheckCircle2,
  CircleAlert,
  Users,
  TrendingUp,
  CalendarDays,
  Calculator,
} from 'lucide-react'

import './Reports.css'
import { BusinessDesignerScene } from '../designer/BusinessDesigner'

const STORAGE_KEYS = {
  business: ['planora_business_profile'],
  location: ['planora_saved_location'],
  investment: ['planora_investment'],
  expenses: ['planora_expenses'],
  revenue: ['planora_revenue'],
  finance: ['planora_financial_summary'],
  design: ['planora_business_design'],
}

const FINANCE_KEY_HINTS = {
  investment: /investment|capital|startup/i,
  customerRevenue: /customer|reach|revenue|sales/i,
  salaries: /salary|staff|employee|payroll/i,
  seasonal: /season|forecast/i,
}

const FINANCIAL_NOTE =
  'All financial values and projections are calculated estimates based on the details provided. They serve as planning references and may change according to actual business conditions and performance.'

// -------------------------------------
// STORAGE HELPERS
// -------------------------------------

function safeParse(raw) {
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

function readStorage(key) {
  try {
    return safeParse(localStorage.getItem(key))
  } catch (error) {
    console.error(`Unable to read ${key}:`, error)
    return null
  }
}

function readPlanoraStorage() {
  const values = {}

  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)

      if (key?.startsWith('planora_')) {
        values[key] = readStorage(key)
      }
    }
  } catch (error) {
    console.error('Unable to read Planora saved data:', error)
  }

  return values
}

function firstValue(source, keys) {
  if (!source || typeof source !== 'object') return undefined

  for (const key of keys) {
    const value = source[key]

    if (
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      return value
    }
  }

  return undefined
}

// -------------------------------------
// DISPLAY HELPERS
// -------------------------------------

function humanize(value) {
  return String(value)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase())
}

function displayValue(value) {
  if (value === null || value === undefined || value === '') {
    return 'Not Added Yet'
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map(item => {
          if (item && typeof item === 'object') {
            return (
              firstValue(item, ['name', 'label', 'title', 'value']) ??
              JSON.stringify(item)
            )
          }

          return String(item)
        }).join(', ')
      : 'Not Added Yet'
  }

  if (typeof value === 'object') {
    return 'Details available'
  }

  return String(value)
}

function getBusinessSelections(value) {
  const items = Array.isArray(value) ? value : []

  return {
    requirements: items
      .filter(
        item =>
          typeof item === 'string' &&
          item.startsWith('Requirement: ')
      )
      .map(item => item.replace('Requirement: ', '')),

    facilities: items
      .filter(
        item =>
          typeof item === 'string' &&
          item.startsWith('Facility: ')
      )
      .map(item => item.replace('Facility: ', '')),
  }
}

function formatCurrency(value) {
  if (value === null || value === undefined || value === '') {
    return 'Not Calculated'
  }

  if (typeof value === 'object') {
    return 'Not Calculated'
  }

  const numeric = Number(
    String(value).replace(/[₹,\s]/g, '')
  )

  if (!Number.isFinite(numeric)) {
    return 'Not Calculated'
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(numeric)
}

function isPrimitive(value) {
  return (
    value === null ||
    ['string', 'number', 'boolean'].includes(typeof value)
  )
}

// -------------------------------------
// DETAIL GRID
// -------------------------------------

function DetailGrid({
  data,
  exclude = [],
  emptyText = 'No saved details available yet.',
}) {
  if (!data || typeof data !== 'object') {
    return <p className="report-empty">{emptyText}</p>
  }

  const entries = Object.entries(data).filter(([key, value]) =>
    !exclude.includes(key) &&
    value !== null &&
    value !== undefined &&
    !['updatedAt', 'createdAt', 'id', 'user', 'user_id'].includes(key)
  )

  if (!entries.length) {
    return <p className="report-empty">{emptyText}</p>
  }

  return (
    <div className="report-detail-grid">
      {entries.map(([key, value]) => (
        <div
          className={`report-detail ${
            !isPrimitive(value) ? 'report-detail-wide' : ''
          }`}
          key={key}
        >
          <span>{humanize(key)}</span>

          {isPrimitive(value) ? (
            <strong>{displayValue(value)}</strong>
          ) : (
            <div className="report-nested-value">
              <DetailGrid data={value} emptyText="No details" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// -------------------------------------
// LOCATION PROFILE
// -------------------------------------

function LocationProfile({ data }) {
  if (!data || typeof data !== 'object') {
    return (
      <p className="report-empty">
        Select and save a location to display its full details here.
      </p>
    )
  }

  const get = (...keys) => firstValue(data, keys)

  const locationName = get('name', 'location_name', 'locationName')
  const area = get('area', 'location_area')
  const city = get('city', 'location_city')
  const state = get('state', 'location_state')
  const score = get(
    'score',
    'match_score',
    'suitability_score',
    'suitability',
    'rating'
  )

  const rent = get('rent', 'monthlyRent', 'monthly_rent')
  const description = get('description')

  const suitability = get(
    'suitable_business_types',
    'suitableBusinessTypes',
    'businessFit',
    'business_fit'
  )

  const footfall = get(
    'footfall',
    'customerFootfall',
    'customer_footfall'
  )

  const competition = get('competition')

  const reasons = get('reasons', 'whyRecommended', 'why_recommended')
const nearby =
  get('nearbyFacilities', 'nearby_facilities')?.length
    ? get('nearbyFacilities', 'nearby_facilities')
    : get('features')
const advantages = get('advantages')
const disadvantages = get('disadvantages')

  const renderList = value => {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) {
      return <p>Not Added Yet</p>
    }

    const items = Array.isArray(value) ? value : [value]

    if (
      items.every(
        item => typeof item !== 'object' || item === null
      )
    ) {
      return (
        <div className="report-location-chips">
          {items.map((item, index) => (
            <span key={index}>{String(item)}</span>
          ))}
        </div>
      )
    }

    return <DetailGrid data={value} />
  }

  return (
    <div className="report-location-profile">
      <div className="report-location-profile-header">
        <div>
          <span className="report-location-eyebrow">
            SELECTED BUSINESS LOCATION
          </span>

          <h3>{displayValue(locationName)}</h3>

          <p>
            {[area, city, state].filter(Boolean).join(', ') ||
              'Location details'}
          </p>
        </div>

        <span className="report-location-match">
          {score !== undefined
            ? `${score}% MATCH`
            : 'Match score unavailable'}
        </span>
      </div>

      {description && (
        <p className="report-location-description">
          {displayValue(description)}
        </p>
      )}

      <div className="report-location-facts">
        {[
          [
            'Monthly Rent',
            rent !== undefined
              ? formatCurrency(rent)
              : 'Not Added Yet',
          ],
          ['Business Fit', suitability],
          ['Customer Footfall', footfall],
          ['Competition', competition],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{displayValue(value)}</strong>
          </div>
        ))}
      </div>

      <div className="report-location-content-grid">
        <div className="report-location-info-block">
          <h4>Why this location is recommended</h4>
          {renderList(reasons)}
        </div>

        <div className="report-location-info-block">
          <h4>Nearby Facilities</h4>
          {renderList(nearby)}
        </div>

        <div className="report-location-pros-cons">
          <div className="report-location-info-block">
            <h4>Advantages</h4>
            {renderList(advantages)}
          </div>

          <div className="report-location-info-block">
            <h4>Disadvantages</h4>
            {renderList(disadvantages)}
          </div>
        </div>
      </div>

      <p className="report-location-disclaimer">
        Location information is displayed from your saved location recommendation.
      </p>
    </div>
  )
}

// -------------------------------------
// REPORT SECTION
// -------------------------------------

function ReportSection({
  icon: Icon,
  title,
  subtitle,
  children,
  status = 'available',
}) {
  return (
    <section className="report-section">
      <div className="report-section-heading">
        <div className="report-section-icon">
          <Icon size={20} />
        </div>

        <div className="report-section-title">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <span className={`report-status ${status}`}>
          {status === 'available' ? (
            <CheckCircle2 size={14} />
          ) : (
            <CircleAlert size={14} />
          )}

          {status === 'available' ? 'Data available' : 'Pending'}
        </span>
      </div>

      {children}
    </section>
  )
}

// -------------------------------------
// DESIGN NORMALIZATION
// -------------------------------------

function normalizeDesign(rawDesign) {
  if (!rawDesign || typeof rawDesign !== 'object') {
    return null
  }

  const nested =
    rawDesign.design_3d ||
    rawDesign.design3D ||
    rawDesign.design_2d ||
    rawDesign.design2D ||
    rawDesign

  const source =
    typeof nested === 'string'
      ? safeParse(nested)
      : nested

  if (!source || typeof source !== 'object') {
    return rawDesign
  }

  const design2D =
    rawDesign.design_2d ||
    rawDesign.design2D ||
    {}

  return {
    ...rawDesign,
    ...source,

    activeFacility:
      firstValue(design2D, [
        'activeFacility',
        'active_facility',
      ]) ??
      firstValue(source, [
        'activeFacility',
        'active_facility',
      ]) ??
      firstValue(rawDesign, [
        'activeFacility',
        'active_facility',
      ]),

    width:
      firstValue(source, [
        'width',
        'roomWidth',
        'room_width',
      ]) ??
      firstValue(rawDesign, [
        'width',
        'roomWidth',
        'room_width',
      ]),

    length:
      firstValue(source, [
        'length',
        'roomLength',
        'room_length',
      ]) ??
      firstValue(rawDesign, [
        'length',
        'roomLength',
        'room_length',
      ]),

    wallHeight:
      firstValue(source, [
        'wallHeight',
        'wall_height',
        'height',
      ]) ??
      firstValue(rawDesign, [
        'wallHeight',
        'wall_height',
      ]),

    furniture:
      firstValue(source, [
        'furniture',
        'furniture_items',
        'items',
      ]) ??
      firstValue(rawDesign, [
        'furniture',
        'furniture_items',
      ]) ??
      [],

    doors:
      firstValue(source, ['doors']) ??
      firstValue(rawDesign, ['doors']) ??
      [],

    windows:
      firstValue(source, ['windows']) ??
      firstValue(rawDesign, ['windows']) ??
      [],

    walls:
      firstValue(source, ['walls']) ??
      firstValue(rawDesign, ['walls']),

    wallStyles:
      firstValue(source, [
        'wallStyles',
        'wall_styles',
      ]) ??
      firstValue(rawDesign, [
        'wallStyles',
        'wall_styles',
      ]),

    floorStyle:
      firstValue(source, [
        'floorStyle',
        'floor_style',
      ]) ??
      firstValue(rawDesign, [
        'floorStyle',
        'floor_style',
      ]),
  }
}

// -------------------------------------
// FINANCE BLOCK
// -------------------------------------

function FinanceBlock({
  title,
  data,
  fallback,
  icon: Icon = Calculator,
}) {
  const available =
    data &&
    typeof data === 'object' &&
    Object.keys(data).length > 0

  return (
    <div className="report-finance-block">
      <div className="report-subheading-with-icon">
        <Icon size={17} />
        <h3>{title}</h3>
      </div>

      {available ? (
        <DetailGrid data={data} />
      ) : (
        <p className="report-empty">
          {fallback || 'No saved details found for this section.'}
        </p>
      )}
    </div>
  )
}

// -------------------------------------
// CUSTOMER REVENUE REPORT
// -------------------------------------

function CustomerRevenueReport({ data }) {
  const source =
    data && typeof data === 'object'
      ? data
      : {}

  const get = (...keys) => firstValue(source, keys)

  const dailyCustomers = Number(
    get(
      'expectedDailyCustomers',
      'expected_daily_customers',
      'dailyCustomers',
      'daily_customers',
      'customersPerDay',
      'customers',
      'customerCount'
    ) ?? 0
  )

  const averageSpend = Number(
    get(
      'averageSpendPerCustomer',
      'average_spend_per_customer',
      'averageSpend',
      'average_spend',
      'averageBill',
      'average_bill'
    ) ?? 0
  )

  const workingDays = Number(
    get(
      'workingDaysPerMonth',
      'working_days_per_month',
      'workingDays',
      'working_days',
      'daysPerMonth'
    ) ?? 0
  )

  const dailyRevenue = dailyCustomers * averageSpend
  const monthlyCustomers = dailyCustomers * workingDays
  const monthlyRevenue = dailyRevenue * workingDays
  const yearlyCustomers = monthlyCustomers * 12
  const yearlyRevenue = monthlyRevenue * 12

  const hasInputs =
    dailyCustomers > 0 &&
    averageSpend > 0 &&
    workingDays > 0

  if (!hasInputs) {
    return (
      <p className="report-empty">
        Save Customer Reach & Revenue details in the Finance Calculator.
      </p>
    )
  }

  return (
    <div className="report-customer-revenue">
      <h4>Customer Reach Details</h4>

      <div className="report-detail-grid">
        <div className="report-detail">
          <span>Expected Daily Customers</span>
          <strong>{dailyCustomers} Customers</strong>
        </div>

        <div className="report-detail">
          <span>Average Spend per Customer</span>
          <strong>{formatCurrency(averageSpend)}</strong>
        </div>

        <div className="report-detail">
          <span>Working Days per Month</span>
          <strong>{workingDays} Days</strong>
        </div>
      </div>

      <h4>Revenue Projection</h4>

      <div className="report-finance-highlights">
        <div>
          <span>Daily Revenue</span>
          <strong>{formatCurrency(dailyRevenue)}</strong>
          <small>{dailyCustomers} customers / day</small>
        </div>

        <div>
          <span>Monthly Revenue</span>
          <strong>{formatCurrency(monthlyRevenue)}</strong>
          <small>{monthlyCustomers} customers / month</small>
        </div>

        <div>
          <span>Yearly Revenue</span>
          <strong>{formatCurrency(yearlyRevenue)}</strong>
          <small>{yearlyCustomers} customers / year</small>
        </div>
      </div>
    </div>
  )
}

// -------------------------------------
// STAFF SALARY PLANNER
// -------------------------------------

function StaffSalaryPlanner({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <p className="report-empty">
        No saved staff details available.
      </p>
    )
  }

  return (
    <div className="report-detail-grid">
      {data.map((staff, index) => {
        const count = Number(staff.count) || 0
        const salary = Number(staff.salary) || 0

        return (
          <div className="report-detail" key={staff.id ?? index}>
            <span>Role</span>
            <strong>{displayValue(staff.role)}</strong>

            <span>Number of Staffs</span>
            <strong>{count}</strong>

            <span>Salary per Person</span>
            <strong>{formatCurrency(salary)}</strong>

            <span>Monthly Total Salary</span>
            <strong>{formatCurrency(count * salary)}</strong>
          </div>
        )
      })}
    </div>
  )
}

// =====================================
// MAIN REPORTS COMPONENT
// =====================================

function Reports() {
  const [apiData, setApiData] = useState(null)
  const [, setApiLoading] = useState(true)
  const [, setApiError] = useState('')

  // -----------------------------------
  // FETCH BACKEND REPORT
  // -----------------------------------

  useEffect(() => {
    let isMounted = true

    const fetchReport = async () => {
      try {
        const token = localStorage.getItem('planora_token')

        if (!token) {
          throw new Error('Please login to view your reports.')
        }

        const savedLocation = safeParse(
          localStorage.getItem('planora_saved_location')
        )

        const locationId = savedLocation?.id

        const query = locationId
          ? `?location_id=${encodeURIComponent(locationId)}`
          : ''

        const baseUrl = import.meta.env.VITE_API_BASE_URL

        const response = await fetch(
          `${baseUrl}/reports/${query}`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Unable to load report data.')
        }

        const result = await response.json()

        if (isMounted) {
          setApiData(result)
        }
      } catch (error) {
        console.error('Report API Error:', error)

        if (isMounted) {
          setApiError(error.message)
        }
      } finally {
        if (isMounted) {
          setApiLoading(false)
        }
      }
    }

    fetchReport()

    return () => {
      isMounted = false
    }
  }, [])

  // -----------------------------------
  // LOAD SAVED DATA
  // -----------------------------------

  const data = useMemo(() => {
    const storage = readPlanoraStorage()

    const get = key => readStorage(key)

    const extras = Object.fromEntries(
      Object.entries(storage).filter(([key]) =>
        !Object.values(STORAGE_KEYS)
          .flat()
          .includes(key)
      )
    )

    return {
      business:
        apiData?.business_summary ||
        get(STORAGE_KEYS.business[0]),

      location: (() => {
  const savedLocation = get(STORAGE_KEYS.location[0]) || {}
  const apiLocation = apiData?.location_report || {}

  return {
    ...savedLocation,
    ...apiLocation,

    nearbyFacilities:
      apiLocation.nearbyFacilities?.length
        ? apiLocation.nearbyFacilities
        : savedLocation.nearbyFacilities?.length
          ? savedLocation.nearbyFacilities
          : savedLocation.features || [],

    advantages:
      apiLocation.advantages?.length
        ? apiLocation.advantages
        : savedLocation.advantages || [],

    disadvantages:
      apiLocation.disadvantages?.length
        ? apiLocation.disadvantages
        : savedLocation.disadvantages || [],

    connectivity:
      apiLocation.connectivity ||
      savedLocation.connectivity ||
      '',
  }
})(),

      investment:
        apiData?.financial_report?.initial_investment ||
        get(STORAGE_KEYS.investment[0]),

      expenses:
        get(STORAGE_KEYS.expenses[0]),

      revenue:
        get(STORAGE_KEYS.revenue[0]),

      finance:
        apiData?.financial_report ||
        get(STORAGE_KEYS.finance[0]),

      design: normalizeDesign(
        apiData?.business_design_report ||
        get(STORAGE_KEYS.design[0])
      ),

      extras,
    }
  }, [apiData])

  // -----------------------------------
  // BUSINESS DATA
  // -----------------------------------

  const businessFields = [
    ['Business Name', ['business_name', 'businessName', 'name']],
    ['Business Type', ['business_type', 'businessType', 'type']],
    ['Business Category', ['business_category', 'businessCategory', 'category']],
    ['Business Description', ['description', 'business_description', 'businessDescription']],
    ['City', ['city', 'business_city', 'businessCity']],
    ['State', ['state', 'business_state', 'businessState']],
  ]

  const businessName = firstValue(data.business, [
    'business_name',
    'businessName',
    'name',
  ])

  const locationName = firstValue(data.location, [
    'name',
    'location_name',
    'locationName',
    'place_name',
    'title',
    'address',
    'area',
  ])

  const businessCity = firstValue(data.business, [
    'city',
    'business_city',
    'businessCity',
  ])

  const businessType = firstValue(data.business, [
    'business_type',
    'businessType',
    'type',
  ])

  const businessSelections = getBusinessSelections(
    firstValue(data.business, ['facilities'])
  )

  // -----------------------------------
  // DESIGN DATA
  // -----------------------------------

  const design = data.design

const reportFurniture = Array.isArray(design?.furniture)
  ? design.furniture
  : []

const furnitureCount = reportFurniture.length

const savedFinancialPlan =
  readStorage('planora_financial_plan') || {}

const financeSummary =
  data.finance && typeof data.finance === 'object'
    ? data.finance
    : {}

const hasFinance = Boolean(
  data.finance ||
  data.investment ||
  data.expenses ||
  data.revenue ||
  Object.keys(savedFinancialPlan).length
)

  // -----------------------------------
  // FINANCIAL DATA
  // -----------------------------------



  // In

  // -----------------------------------
  // EXTRA FINANCIAL DATA
  // -----------------------------------

  const extraEntries = Object.entries(data.extras || {})

  const financeExtras = extraEntries.filter(([key]) =>
    /finance|investment|customer|reach|revenue|salary|staff|season|forecast|expense|payroll/i.test(key)
  )

  const getFinanceExtra = pattern => {
    const found = financeExtras.filter(([key]) =>
      pattern.test(key)
    )

    return found.length
      ? Object.fromEntries(found)
      : null
  }

  const investmentData =
    data.investment ||
    getFinanceExtra(FINANCE_KEY_HINTS.investment)

  // Customer Revenue
  const customerRevenueData =
    savedFinancialPlan.revenue ||
    savedFinancialPlan.calculations ||
    savedFinancialPlan.customerRevenue ||
    savedFinancialPlan.customer_revenue ||
    getFinanceExtra(FINANCE_KEY_HINTS.customerRevenue) ||
    data.revenue ||
    {}

  // Staff Salary
  const salaryData =
    apiData?.financial_report?.staff_details ||
    savedFinancialPlan.staff ||
    getFinanceExtra(FINANCE_KEY_HINTS.salaries)

  // Seasonal Forecast
  const seasonalData =
    apiData?.financial_report?.expense_details?.season ||
    savedFinancialPlan.season ||
    getFinanceExtra(FINANCE_KEY_HINTS.seasonal)

  // -----------------------------------
  // DEBUG LOGS
  // -----------------------------------

  const investmentValue =
  savedFinancialPlan?.calculations?.totalInvestment ??
  financeSummary?.totalInvestment ??
  0

const expenseValue =
  financeSummary?.projected_monthly_expenses ??
  savedFinancialPlan?.calculations?.fixedMonthlyExpenses ??
  0

const revenueValue =
  financeSummary?.monthly_revenue ??
  (
    (savedFinancialPlan?.revenue?.customers ?? 0) *
    (savedFinancialPlan?.revenue?.averageBill ?? 0) *
    (savedFinancialPlan?.revenue?.workingDays ?? 0)
  )

const profitValue =
  financeSummary?.monthly_profit ??
  0
  console.log('INVESTMENT VALUE:', investmentValue)
  console.log('EXPENSE VALUE:', expenseValue)
  console.log('REVENUE VALUE:', revenueValue)
  console.log('PROFIT VALUE:', profitValue)

  // -----------------------------------
  // PRINT
  // -----------------------------------

  const printReport = () => {
    window.print()
  }

  // ===================================
  // JSX
  // ===================================

  return (
    <main className="reports-page">

      <header className="reports-header no-print">
        <div className="reports-brand">
          <span className="reports-brand-mark">P</span>
          <span>
            PLANORA <small>BUSINESS STUDIO</small>
          </span>
        </div>

        <nav className="reports-nav" aria-label="Main navigation">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/business-profile">Business Profile</Link>
          <Link to="/location-recommendation">Location</Link>
          <Link to="/financial-calculator">Finance</Link>
          <Link to="/business-designer">Designer</Link>
          <Link to="/reports" className="active">Reports</Link>
        </nav>
      </header>

      <div className="reports-container">

        <div className="pdf-report-header">
          <h1>PLANORA</h1>
          <p>BUSINESS REPORT</p>
        </div>

        <div className="reports-page-heading">
          <div>
            <span className="reports-eyebrow">
              YOUR BUSINESS AT A GLANCE
            </span>

            <h1>Final Business Report</h1>

            <p>
              Review your saved business, location, financial and design information.
            </p>
          </div>

          <div className="reports-heading-actions no-print">
            <Link to="/dashboard" className="reports-back-button">
              <ArrowLeft size={16} />
              Dashboard
            </Link>

            <button
              type="button"
              className="reports-print-button"
              onClick={printReport}
            >
              <Printer size={16} />
              Download / Print PDF
            </button>
          </div>
        </div>

        {/* OVERVIEW */}

        <div className="reports-overview">

          <article className="reports-overview-card">
            <span className="overview-icon">
              <Building2 size={19} />
            </span>

            <div>
              <small>Business</small>
              <strong>{displayValue(businessName)}</strong>
            </div>
          </article>

          <article className="reports-overview-card">
            <span className="overview-icon">
              <MapPin size={19} />
            </span>

            <div>
              <small>Selected Location</small>
              <strong>{displayValue(locationName)}</strong>
            </div>
          </article>

          <article className="reports-overview-card">
            <span className="overview-icon">
              <Wallet size={19} />
            </span>

            <div>
              <small>Initial Investment</small>
              <strong>{formatCurrency(investmentValue)}</strong>
            </div>
          </article>

          <article className="reports-overview-card">
            <span className="overview-icon">
              <Sofa size={19} />
            </span>

            <div>
              <small>Design Items</small>
              <strong>
                {design
                  ? `${furnitureCount} furniture items`
                  : 'Not Added Yet'}
              </strong>
            </div>
          </article>

        </div>

        {/* 1. BUSINESS SUMMARY */}

        <ReportSection
          icon={Building2}
          title="1. Business Summary"
          subtitle="Business profile details and selected requirements saved in your profile."
          status={data.business ? 'available' : 'pending'}
        >
          {data.business ? (
            <>
              <div className="report-detail-grid">
                {businessFields.map(([label, keys]) => {
                  const value = firstValue(data.business, keys)

                  return (
                    <div className="report-detail" key={label}>
                      <span>{label}</span>
                      <strong>{displayValue(value)}</strong>
                    </div>
                  )
                })}
              </div>

              <div className="report-subdetails">
                <h3>Business Requirements</h3>

                <div className="report-detail-grid">
                  <div className="report-detail report-detail-wide">
                    <span>Selected Requirements</span>
                    <strong>
                      {displayValue(businessSelections.requirements)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="report-subdetails">
                <h3>Business Facilities</h3>

                <div className="report-detail-grid">
                  <div className="report-detail report-detail-wide">
                    <span>Selected Facilities</span>
                    <strong>
                      {displayValue(businessSelections.facilities)}
                    </strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="report-empty">
              Complete and save your Business Profile to display these details.
            </p>
          )}
        </ReportSection>

        {/* 2. LOCATION REPORT */}

        <ReportSection
          icon={MapPin}
          title="2. Location Report"
          subtitle="Business city and type, followed by the complete saved details of your selected location."
          status={data.location ? 'available' : 'pending'}
        >
          <div className="report-detail-grid report-location-business">
            <div className="report-detail">
              <span>Business City</span>
              <strong>{displayValue(businessCity)}</strong>
            </div>

            <div className="report-detail">
              <span>Business Type</span>
              <strong>{displayValue(businessType)}</strong>
            </div>
          </div>

          <div className="report-subdetails">
            <h3>Selected Location – Full Details</h3>
            <LocationProfile data={data.location} />
          </div>
        </ReportSection>

        {/* 3. FINANCIAL REPORT */}

        <ReportSection
          icon={Wallet}
          title="3. Financial Report"
          subtitle="Saved investment, customer reach and revenue, staff salary and seasonal forecast details."
          status={hasFinance || financeExtras.length > 0 ? 'available' : 'pending'}
        >

          <div className="report-finance-highlights">

            <div>
              <span>Initial Investment</span>
              <strong>{formatCurrency(investmentValue)}</strong>
            </div>

            <div>
              <span>Monthly Expenses</span>
              <strong>{formatCurrency(expenseValue)}</strong>
            </div>

            <div>
              <span>Monthly Revenue</span>
              <strong>{formatCurrency(revenueValue)}</strong>
            </div>

            <div>
              <span>Estimated Monthly Profit</span>
              <strong>{formatCurrency(profitValue)}</strong>
            </div>

          </div>

          <div className="report-finance-sections">

            <FinanceBlock
              title="3.1 Investment – Full Details"
              icon={Wallet}
              data={investmentData}
              fallback="Save the Investment section in the Finance Calculator to show the complete investment breakdown."
            />

            <div className="report-finance-block">
              <div className="report-subheading-with-icon">
                <TrendingUp size={17} />
                <h3>3.2 Customer Reach & Revenue Calculation</h3>
              </div>

              <CustomerRevenueReport data={customerRevenueData} />
            </div>

            <div className="report-finance-block">
              <div className="report-subheading-with-icon">
                <Users size={17} />
                <h3>3.3 Staff Salary Planner</h3>
              </div>

              <StaffSalaryPlanner data={salaryData} />
            </div>

            <FinanceBlock
              title="3.4 Seasonal Revenue Forecasting"
              icon={CalendarDays}
              data={seasonalData}
              fallback="Save Seasonal Revenue Forecasting details in the Finance Calculator."
            />

          </div>

          <div className="report-financial-note">
            <h3>Financial Planning Note</h3>
            <p>{FINANCIAL_NOTE}</p>
          </div>

          {!hasFinance && financeExtras.length === 0 && (
            <p className="report-empty">
              Complete and save your Finance Calculator to display financial details.
            </p>
          )}

        </ReportSection>

        {/* 4. BUSINESS DESIGN REPORT */}

        <ReportSection
          icon={Ruler}
          title="4. Business Design Report"
          subtitle="Saved room dimensions, 3D top-view layout and design components."
          status={design ? 'available' : 'pending'}
        >

          {design ? (
            <>
              <div className="report-finance-highlights design-highlights">

                <div>
                  <span>Room Width</span>
                  <strong>{displayValue(design.width)} m</strong>
                </div>

                <div>
                  <span>Room Length</span>
                  <strong>{displayValue(design.length)} m</strong>
                </div>

                <div>
                  <span>Wall Height</span>
                  <strong>{displayValue(design.wallHeight)} m</strong>
                </div>

                <div>
                  <span>Floor Area</span>

                  <strong>
                    {design.width != null &&
                    design.length != null &&
                    Number.isFinite(Number(design.width)) &&
                    Number.isFinite(Number(design.length))
                      ? `${Number(design.width) * Number(design.length)} m²`
                      : displayValue(
                          design.floorArea ?? design.floor_area
                        )}
                  </strong>
                </div>

              </div>

              <div className="report-subdetails report-floorplan-section">
                <h3>3D Business Design</h3>

                <div className="business-design-3d-preview">
                  <BusinessDesignerScene
                    design={{
                      ...design,
                      furniture: reportFurniture,
                    }}
                  />
                </div>
              </div>

              <div className="report-subdetails">
                <h3>4.3 Design Components</h3>

                <div className="report-detail-grid">

                  <div className="report-detail">
                    <span>Furniture Items</span>
                    <strong>{furnitureCount}</strong>
                  </div>

                  <div className="report-detail">
                    <span>Doors</span>
                    <strong>
                      {Array.isArray(design.doors)
                        ? design.doors.length
                        : 0}
                    </strong>
                  </div>

                  <div className="report-detail">
                    <span>Windows</span>
                    <strong>
                      {Array.isArray(design.windows)
                        ? design.windows.length
                        : 0}
                    </strong>
                  </div>

                  <div className="report-detail">
                    <span>Walls</span>
                    <strong>
                      {design.walls
                        ? Object.values(design.walls).filter(Boolean).length
                        : 'Not Added Yet'}
                    </strong>
                  </div>

                </div>

                {reportFurniture.length > 0 && (
                  <div className="report-subdetails">
                    <h3>Furniture & Component Labels</h3>

                    <DetailGrid
                      data={reportFurniture
                        .map((item, index) => ({
                          [`Item ${index + 1}`]:
                            item.name ||
                            item.label ||
                            humanize(
                              item.type ||
                              item.category ||
                              'Component'
                            ),

                          Type:
                            item.type ||
                            item.category ||
                            'Not specified',
                        }))
                        .reduce(
                          (acc, item, index) => ({
                            ...acc,
                            [`Component ${index + 1}`]: item,
                          }),
                          {}
                        )}
                    />
                  </div>
                )}
              </div>

              {design.updatedAt && (
                <p className="report-updated">
                  Last saved:{' '}
                  {new Date(design.updatedAt).toLocaleString('en-IN')}
                </p>
              )}
            </>
          ) : (
            <p className="report-empty">
              Save your room layout in Business Designer to include the 3D top-view preview and design components.
            </p>
          )}

        </ReportSection>

        {/* DOCUMENT CENTER */}

        <section className="reports-document-panel no-print">
          <div className="document-icon">
            <FileText size={22} />
          </div>

          <div>
            <h2>Document Center</h2>
            <p>
              Generate a professional Planora business report document.
            </p>
          </div>

          <button type="button" onClick={printReport}>
            <Printer size={16} />
            Download / Print PDF
          </button>
        </section>

        {/* FOOTER */}

        <footer className="reports-footer">
          <span>PLANORA · SMART BUSINESS PLANNING</span>

          <span>
            Report generated on{' '}
            {new Date().toLocaleDateString('en-IN')}
          </span>
        </footer>

      </div>
    </main>
  )
}

export default Reports
