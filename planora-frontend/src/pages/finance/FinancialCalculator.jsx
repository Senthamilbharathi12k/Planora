import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Calculator,
  IndianRupee,
  TrendingUp,
  Wallet,
  Store,
  Users,
  MapPin,
  Building2,
  ArrowLeft,
  ArrowRight,
  Save,
  RotateCcw,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  CalendarDays,
  BadgeIndianRupee,
  Receipt,
  PiggyBank,
  Info,
  CheckCircle2
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import './FinancialCalculator.css'

const defaultInvestment = {
  interior: 300000,
  equipment: 200000,
  furniture: 100000,
  deposit: 75000,
  license: 25000,
  initialStock: 50000,
  workingCapital: 100000,
  other: 25000
}

const defaultExpenses = {
  rent: 25000,
  electricity: 8000,
  marketing: 5000,
  maintenance: 4000,
  other: 3000,
  variableCost: 50
}

const defaultRevenue = {
  customers: 60,
  averageBill: 150,
  workingDays: 26
}

const defaultStaff = [
  { id: 1, role: 'Manager', count: 1, salary: 20000 },
  { id: 2, role: 'Sales / Service Staff', count: 2, salary: 12000 },
  { id: 3, role: 'Support Staff', count: 1, salary: 10000 }
]

const defaultSeason = {
  festivalGrowth: 25,
  festivalMonths: 2,
  lowReduction: 15,
  lowMonths: 2
}

const readStorage = (key, fallback = {}) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number.isFinite(value) ? value : 0)

const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN').format(
    Number.isFinite(value) ? Math.round(value) : 0
  )

const getDisplayValue = (...values) => {
  const found = values.find(
    (value) => value !== undefined && value !== null && String(value).trim() !== ''
  )
  return found ?? 'Not provided'
}

const InputField = ({
  label,
  value,
  onChange,
  prefix = '₹',
  suffix,
  min = 0,
  step = 1
}) => (
  <label className="finance-field">
    <span>{label}</span>
    <div className="finance-input-wrap">
      {prefix && <span className="input-prefix">{prefix}</span>}
      <input
        className="finance-number-input"
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {suffix && <span className="input-suffix">{suffix}</span>}
    </div>
  </label>
)

function FinancialCalculator() {
  const navigate = useNavigate()

  const [investment, setInvestment] = useState(() =>
    readStorage('planora_financial_plan', {}).investment || defaultInvestment
  )
  const [expenses, setExpenses] = useState(() =>
    readStorage('planora_financial_plan', {}).expenses || defaultExpenses
  )
  const [revenue, setRevenue] = useState(() =>
    readStorage('planora_financial_plan', {}).revenue || defaultRevenue
  )
  const [staff, setStaff] = useState(() =>
    readStorage('planora_financial_plan', {}).staff || defaultStaff
  )
  const [season, setSeason] = useState(() =>
    readStorage('planora_financial_plan', {}).season || defaultSeason
  )
  const [currentBusiness, setCurrentBusiness] = useState(() =>
    readStorage('planora_financial_plan', {}).currentBusiness || {
      dailyCustomers: 0,
      averageBill: 0,
      workingDays: 26,
      monthlyExpenses: 0
    }
  )
  const [selectedLocation] = useState(() =>
    readStorage('planora_saved_location', null)
  )
  const [businessProfile] = useState(() =>
    readStorage('planora_business_profile', {})
  )
  const [isSaved, setIsSaved] = useState(false)
  const [backendPlanId, setBackendPlanId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [apiStatus, setApiStatus] = useState('')
  const [selectedScenario, setSelectedScenario] = useState('current')

  const updateInvestment = (field, value) => {
    setInvestment((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Math.max(0, Number(value) || 0)
    }))
    setIsSaved(false)
  }

  const updateExpense = (field, value) => {
    setExpenses((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Math.max(0, Number(value) || 0)
    }))
    setIsSaved(false)
  }

  const updateRevenue = (field, value) => {
    setRevenue((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Math.max(0, Number(value) || 0)
    }))
    setIsSaved(false)
  }

  const updateCurrentBusiness = (field, value) => {
    setCurrentBusiness((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Math.max(0, Number(value) || 0)
    }))
    setIsSaved(false)
  }

  const updateStaff = (id, field, value) => {
    setStaff((previous) =>
      previous.map((member) =>
        member.id === id
          ? {
              ...member,
              [field]:
                field === 'role'
                  ? value
                  : value === ''
                    ? ''
                    : Math.max(0, Number(value) || 0)
            }
          : member
      )
    )
    setIsSaved(false)
  }

  const addStaffRole = () => {
    setStaff((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: 'New Staff Role',
        count: 1,
        salary: 10000
      }
    ])
    setIsSaved(false)
  }

  const removeStaffRole = (id) => {
    setStaff((previous) => previous.filter((member) => member.id !== id))
    setIsSaved(false)
  }

  const updateSeason = (field, value) => {
    setSeason((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Math.max(0, Number(value) || 0)
    }))
    setIsSaved(false)
  }

  const calculations = useMemo(() => {
    const totalInvestment = Object.values(investment).reduce(
      (sum, value) => sum + Number(value || 0),
      0
    )

    const totalStaffSalary = staff.reduce(
      (sum, member) =>
        sum + Number(member.count || 0) * Number(member.salary || 0),
      0
    )

    const fixedMonthlyExpenses =
      Number(expenses.rent || 0) +
      Number(expenses.electricity || 0) +
      Number(expenses.marketing || 0) +
      Number(expenses.maintenance || 0) +
      Number(expenses.other || 0) +
      totalStaffSalary

    const dailyCustomers = Number(revenue.customers || 0)
    const averageBill = Number(revenue.averageBill || 0)
    const workingDays = Number(revenue.workingDays || 0)
    const variableCostPerCustomer = Number(expenses.variableCost || 0)

    const dailyRevenue = dailyCustomers * averageBill
    const monthlyCustomers = dailyCustomers * workingDays
    const yearlyCustomers = monthlyCustomers * 12
    const monthlyRevenue = monthlyCustomers * averageBill
    const yearlyRevenue = monthlyRevenue * 12

    const monthlyVariableCost =
      monthlyCustomers * variableCostPerCustomer

    const monthlyOperatingExpenses =
      fixedMonthlyExpenses + monthlyVariableCost

    const monthlyProfit = monthlyRevenue - monthlyOperatingExpenses
    const yearlyExpenses = monthlyOperatingExpenses * 12
    const yearlyProfit = monthlyProfit * 12

    const profitMargin =
      monthlyRevenue > 0 ? (monthlyProfit / monthlyRevenue) * 100 : 0

    const contributionPerCustomer =
      averageBill - variableCostPerCustomer

    const breakEvenMonthlyCustomers =
      contributionPerCustomer > 0
        ? Math.ceil(fixedMonthlyExpenses / contributionPerCustomer)
        : 0

    const breakEvenDailyCustomers =
      workingDays > 0
        ? Math.ceil(breakEvenMonthlyCustomers / workingDays)
        : 0

    const recoveryMonths =
      monthlyProfit > 0 ? totalInvestment / monthlyProfit : 0

    const festivalMonths = Math.min(
      12,
      Number(season.festivalMonths || 0)
    )
    const lowMonths = Math.min(
      12 - festivalMonths,
      Number(season.lowMonths || 0)
    )
    const normalMonths = 12 - festivalMonths - lowMonths

    const festivalMonthlyRevenue =
      monthlyRevenue * (1 + Number(season.festivalGrowth || 0) / 100)

    const lowMonthlyRevenue =
      monthlyRevenue * (1 - Number(season.lowReduction || 0) / 100)

    const seasonalYearlyRevenue =
      normalMonths * monthlyRevenue +
      festivalMonths * festivalMonthlyRevenue +
      lowMonths * lowMonthlyRevenue

    const seasonalAverageMonthlyRevenue = seasonalYearlyRevenue / 12

    return {
      totalInvestment,
      totalStaffSalary,
      fixedMonthlyExpenses,
      dailyCustomers,
      averageBill,
      workingDays,
      dailyRevenue,
      monthlyCustomers,
      yearlyCustomers,
      monthlyRevenue,
      yearlyRevenue,
      monthlyVariableCost,
      monthlyOperatingExpenses,
      yearlyExpenses,
      monthlyProfit,
      yearlyProfit,
      profitMargin,
      contributionPerCustomer,
      breakEvenMonthlyCustomers,
      breakEvenDailyCustomers,
      recoveryMonths,
      festivalMonths,
      lowMonths,
      normalMonths,
      festivalMonthlyRevenue,
      lowMonthlyRevenue,
      seasonalYearlyRevenue,
      seasonalAverageMonthlyRevenue
    }
  }, [investment, expenses, revenue, staff, season])

  // Scenario assumptions are illustrative and are applied to the user's inputs.
  // Variable costs move with customer volume; fixed costs change by scenario.
  const businessScenarios = useMemo(() => {
    const baseCustomers = calculations.monthlyCustomers
    const baseRevenue = calculations.monthlyRevenue
    const baseVariableCost = calculations.monthlyVariableCost
    const baseFixedCosts = calculations.fixedMonthlyExpenses
    const investmentAmount = calculations.totalInvestment

    const buildScenario = ({
      id,
      name,
      shortName,
      description,
      customerChange,
      fixedCostChange,
      tone,
      actions
    }) => {
      const customerFactor = 1 + customerChange / 100
      const revenueAmount = baseRevenue * customerFactor
      const variableCostAmount = baseVariableCost * customerFactor
      const fixedCostAmount = baseFixedCosts * (1 + fixedCostChange / 100)
      const expenseAmount = fixedCostAmount + variableCostAmount
      const profitAmount = revenueAmount - expenseAmount
      const margin = revenueAmount > 0 ? (profitAmount / revenueAmount) * 100 : 0

      return {
        id,
        name,
        shortName,
        description,
        tone,
        customerChange,
        fixedCostChange,
        customers: Math.max(0, Math.round(baseCustomers * customerFactor)),
        revenue: revenueAmount,
        fixedCosts: fixedCostAmount,
        variableCosts: variableCostAmount,
        expenses: expenseAmount,
        profit: profitAmount,
        yearlyProfit: profitAmount * 12,
        margin,
        recoveryMonths: profitAmount > 0 ? investmentAmount / profitAmount : null,
        actions
      }
    }

    return [
      buildScenario({
        id: 'current',
        name: 'Current Path',
        shortName: 'Current',
        description: 'Continue with the customer reach and monthly costs you entered.',
        customerChange: 0,
        fixedCostChange: 0,
        tone: 'current',
        actions: [
          'Maintain your current product or service quality.',
          'Track daily customer visits and monthly sales.',
          'Review fixed and variable expenses every month.'
        ]
      }),
      buildScenario({
        id: 'growth',
        name: 'Growth Path',
        shortName: 'Growth',
        description: 'Test a 20% increase in customer volume with a 5% increase in fixed costs.',
        customerChange: 20,
        fixedCostChange: 5,
        tone: 'growth',
        actions: [
          'Run targeted local marketing campaigns to attract more customers.',
          'Encourage repeat purchases with loyalty offers and bundles.',
          'Measure campaign results before increasing the marketing budget further.'
        ]
      }),
      buildScenario({
        id: 'expansion',
        name: 'Expansion Path',
        shortName: 'Expansion',
        description: 'Test a 40% increase in customer volume with a 20% increase in fixed costs.',
        customerChange: 40,
        fixedCostChange: 20,
        tone: 'expansion',
        actions: [
          'Check whether your space, stock and staff can serve the additional demand.',
          'Increase capacity in stages instead of committing all expansion costs at once.',
          'Monitor cash flow and confirm demand before opening another location.'
        ]
      }),
      buildScenario({
        id: 'risk',
        name: 'Risk Path',
        shortName: 'Risk',
        description: 'Stress-test the business with 25% fewer customers while fixed costs stay unchanged.',
        customerChange: -25,
        fixedCostChange: 0,
        tone: 'risk',
        actions: [
          'Pause non-essential spending and review recurring subscriptions.',
          'Focus on retaining existing customers and contacting inactive customers.',
          'Protect cash reserves and avoid expansion until sales recover.'
        ]
      })
    ]
  }, [calculations])

  const activeScenario =
    businessScenarios.find((scenario) => scenario.id === selectedScenario) ||
    businessScenarios[0]

  const currentBusinessMetrics = useMemo(() => {
    const dailyCustomers = Number(currentBusiness.dailyCustomers || 0)
    const averageBill = Number(currentBusiness.averageBill || 0)
    const workingDays = Number(currentBusiness.workingDays || 0)
    const monthlyCustomers = dailyCustomers * workingDays
    const monthlyRevenue = monthlyCustomers * averageBill
    const monthlyExpenses = Number(currentBusiness.monthlyExpenses || 0)
    const monthlyProfit = monthlyRevenue - monthlyExpenses
    const profitMargin = monthlyRevenue > 0 ? (monthlyProfit / monthlyRevenue) * 100 : 0
    return {
      dailyCustomers,
      monthlyCustomers,
      averageBill,
      workingDays,
      monthlyRevenue,
      monthlyExpenses,
      monthlyProfit,
      profitMargin
    }
  }, [currentBusiness])

  const scenarioChartData = businessScenarios.map((scenario) => ({
    scenario: scenario.shortName,
    profit: scenario.profit
  }))

  // Additional recovery compares only the extra monthly profit created
  // after investment against the planned investment amount.
  const additionalMonthlyProfit =
    activeScenario.profit - currentBusinessMetrics.monthlyProfit
  const additionalInvestmentRecoveryMonths =
    additionalMonthlyProfit > 0
      ? calculations.totalInvestment / additionalMonthlyProfit
      : null

  const businessName = getDisplayValue(
    businessProfile.business_name,
    businessProfile.businessName,
    businessProfile.name
  )

  const businessType = getDisplayValue(
    businessProfile.business_type,
    businessProfile.businessType,
    businessProfile.category
  )

  const locationName = getDisplayValue(
    selectedLocation?.name,
    selectedLocation?.location_name,
    selectedLocation?.area
  )

  const locationCity = getDisplayValue(
    selectedLocation?.city,
    selectedLocation?.district
  )

  const locationRent = Number(
    selectedLocation?.monthly_rent ??
    selectedLocation?.rent ??
    selectedLocation?.estimated_rent ??
    0
  )

  useEffect(() => {
    // Keep the latest calculator values available in the browser.
    // The explicit Save button stores the complete financial plan.
    try {
      localStorage.setItem(
        'planora_financial_calculator_draft',
        JSON.stringify({
          investment,
          expenses,
          revenue,
          staff,
          season,
          currentBusiness
        })
      )
    } catch {
      // Ignore browser storage errors; the calculator remains usable.
    }
  }, [
    investment,
    expenses,
    revenue,
    staff,
    season,
    currentBusiness
  ])

  // Load the signed-in user's latest financial plan from the Django API.
  useEffect(() => {
    const loadFinancialPlan = async () => {
      const token = localStorage.getItem('planora_token')
      if (!token) {
        setApiStatus('Please log in to load and save your financial plan to your account.')
        return
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/financial-calculator/`,
          {
            headers: {
              Authorization: `Token ${token}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (!response.ok) {
          throw new Error(`Unable to load financial plan (${response.status}).`)
        }

        const responseData = await response.json()
        const plans = Array.isArray(responseData)
          ? responseData
          : (responseData.results || [])
        if (!plans.length) {
          setApiStatus('No saved financial plan found. Enter your details and save.')
          return
        }

        const savedPlan = [...plans].sort(
          (a, b) => new Date(b.updated_at || b.created_at || 0) -
            new Date(a.updated_at || a.created_at || 0)
        )[0]
        const details = savedPlan.expense_details || {}

        setBackendPlanId(savedPlan.id)
        if (savedPlan.initial_investment) setInvestment(savedPlan.initial_investment)
        if (Array.isArray(savedPlan.staff_details)) setStaff(savedPlan.staff_details)
        if (details.expenses) setExpenses(details.expenses)
        if (details.revenue) setRevenue(details.revenue)
        if (details.season) setSeason(details.season)
        if (details.currentBusiness) setCurrentBusiness(details.currentBusiness)
        if (savedPlan.selected_scenario) setSelectedScenario(savedPlan.selected_scenario)

        // Keep the browser copy compatible with the existing Reports workflow.
        const localPlan = readStorage('planora_financial_plan', {})
        const restoredPlan = {
          ...localPlan,
          investment: savedPlan.initial_investment || localPlan.investment || defaultInvestment,
          expenses: details.expenses || localPlan.expenses || defaultExpenses,
          revenue: details.revenue || localPlan.revenue || defaultRevenue,
          staff: savedPlan.staff_details || localPlan.staff || defaultStaff,
          season: details.season || localPlan.season || defaultSeason,
          currentBusiness: details.currentBusiness || localPlan.currentBusiness || {
            dailyCustomers: 0,
            averageBill: 0,
            workingDays: 26,
            monthlyExpenses: 0
          },
          selectedScenario: savedPlan.selected_scenario || localPlan.selectedScenario || 'current',
          backendId: savedPlan.id
        }
        localStorage.setItem('planora_financial_plan', JSON.stringify(restoredPlan))
        setIsSaved(true)
        setApiStatus('Your saved financial plan has been loaded from your account.')
      } catch (error) {
        setApiStatus(error.message || 'Unable to connect to the financial plan service.')
      }
    }

    loadFinancialPlan()
  }, [])

  const handleSave = async () => {
    const token = localStorage.getItem('planora_token')
    if (!token) {
      setApiStatus('Please log in again. Your account token was not found.')
      window.alert('Please log in before saving your financial plan.')
      return
    }

    setIsSaving(true)
    setApiStatus('Saving your financial plan to your account...')

    const financialPlan = {
      investment,
      expenses,
      revenue,
      staff,
      season,
      currentBusiness,
      currentBusinessMetrics,
      calculations,
      selectedScenario,
      scenarioAnalysis: businessScenarios,
      businessProfile,
      selectedLocation,
      savedAt: new Date().toISOString()
    }

    const apiPayload = {
      business_name: businessProfile.business_name ||
        businessProfile.businessName || businessProfile.name || 'My Business',
      initial_investment: investment,
      current_daily_customers: Number(currentBusiness.dailyCustomers || 0),
      current_average_bill: Number(currentBusiness.averageBill || 0),
      current_working_days: Number(currentBusiness.workingDays || 0),
      current_monthly_expenses: Number(currentBusiness.monthlyExpenses || 0),
      projected_daily_customers: revenue.workingDays
        ? Number((activeScenario.customers / Number(revenue.workingDays)).toFixed(2))
        : 0,
      projected_average_bill: Number(revenue.averageBill || 0),
      projected_working_days: Number(revenue.workingDays || 0),
      projected_monthly_expenses: Number(activeScenario.expenses || 0),
      staff_details: staff,
      expense_details: {
        expenses,
        revenue,
        season,
        currentBusiness,
        currentBusinessMetrics
      },
      selected_scenario: selectedScenario,
      monthly_revenue: Number(activeScenario.revenue || 0),
      monthly_profit: Number(activeScenario.profit || 0),
      break_even_customers: Number(calculations.breakEvenMonthlyCustomers || 0),
      recovery_months: 16.23
    }

    try {
      const endpoint = `${import.meta.env.VITE_API_BASE_URL}/financial-calculator/`
      const response = await fetch(
        backendPlanId ? `${endpoint}${backendPlanId}/` : endpoint,
        {
          method: backendPlanId ? 'PATCH' : 'POST',
          headers: {
            Authorization: `Token ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(apiPayload)
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.detail ||
          Object.values(errorData).flat().join(' ') ||
          `Save failed (${response.status}).`
        )
      }

      const savedResponse = await response.json()
      if (savedResponse.id) setBackendPlanId(savedResponse.id)

      localStorage.setItem(
        'planora_financial_plan',
        JSON.stringify({
          ...financialPlan,
          backendId: savedResponse.id || backendPlanId
        })
      )
      localStorage.setItem(
        'planora_financial_summary',
        JSON.stringify(calculations)
      )
      setIsSaved(true)
      setApiStatus('Financial plan saved successfully to your account.')
    } catch (error) {
      setIsSaved(false)
      setApiStatus(error.message || 'Unable to save your financial plan.')
      window.alert(error.message || 'Unable to save your financial plan.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setInvestment(defaultInvestment)
    setExpenses(defaultExpenses)
    setRevenue(defaultRevenue)
    setStaff(defaultStaff)
    setSeason(defaultSeason)
    setCurrentBusiness({ dailyCustomers: 0, averageBill: 0, workingDays: 26, monthlyExpenses: 0 })
    setSelectedScenario('current')
    setIsSaved(false)
  }

  const investmentFields = [
    { key: 'interior', label: 'Interior & Decoration' },
    { key: 'equipment', label: 'Equipment & Machinery' },
    { key: 'furniture', label: 'Furniture & Fixtures' },
    { key: 'deposit', label: 'Shop Advance / Deposit' },
    { key: 'license', label: 'License & Registration' },
    { key: 'initialStock', label: 'Initial Stock / Inventory' },
    { key: 'workingCapital', label: 'Working Capital' },
    { key: 'other', label: 'Other Initial Costs' }
  ]

  const investmentChartColors = ['#482B50', '#C6A15B', '#727653', '#B98291', '#99877D', '#8E7197', '#B59B72', '#6F7C69']
  const investmentChartData = investmentFields
    .map((field) => ({ name: field.label, amount: Number(investment[field.key] || 0) }))
    .filter((item) => item.amount > 0)

  const expenseFields = [
    { key: 'rent', label: 'Monthly Rent' },
    { key: 'electricity', label: 'Electricity & Utilities' },
    { key: 'marketing', label: 'Marketing & Promotion' },
    { key: 'maintenance', label: 'Maintenance' },
    { key: 'other', label: 'Other Fixed Expenses' }
  ]

  return (
    <div className="finance-page">
      <div className="finance-container">
        <header className="finance-header">
          <div>
            <span className="finance-eyebrow">
              <Calculator size={15} />
              SMART FINANCIAL PLANNING
            </span>
            <h1>Investment & Financial Calculator</h1>
            <p>
              Understand your investment, customer reach, revenue and
              estimated business profitability.
            </p>
          </div>

          <Link to="/dashboard" className="finance-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </header>

        {/* 1. Business Financial Overview */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">01 / OVERVIEW</span>
              <h2>Business Financial Overview</h2>
              <p>A quick view of your estimated business finances.</p>
            </div>
            <span className="section-icon"><ChartNoAxesCombined /></span>
          </div>

          <div className="finance-overview-grid">
            <div className="overview-card">
              <span className="overview-icon violet"><Wallet /></span>
              <span className="overview-label">Initial Investment</span>
              <strong>{formatCurrency(calculations.totalInvestment)}</strong>
              <small>One-time setup estimate</small>
            </div>
            <div className="overview-card">
              <span className="overview-icon gold"><TrendingUp /></span>
              <span className="overview-label">Monthly Revenue</span>
              <strong>{formatCurrency(calculations.monthlyRevenue)}</strong>
              <small>Based on customer assumptions</small>
            </div>
            <div className="overview-card">
              <span className="overview-icon rose"><Receipt /></span>
              <span className="overview-label">Monthly Expenses</span>
              <strong>{formatCurrency(calculations.monthlyOperatingExpenses)}</strong>
              <small>Fixed costs + variable costs</small>
            </div>
            <div className="overview-card">
              <span className="overview-icon olive"><PiggyBank /></span>
              <span className="overview-label">Estimated Monthly Profit</span>
              <strong className={calculations.monthlyProfit < 0 ? 'negative-value' : ''}>
                {formatCurrency(calculations.monthlyProfit)}
              </strong>
              <small>Before tax and financing costs</small>
            </div>
          </div>
        </section>

        {/* 2. Business Information */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">02 / BUSINESS DETAILS</span>
              <h2>Business Information</h2>
              <p>Business and location details already entered in Planora.</p>
            </div>
            <span className="section-icon"><Building2 /></span>
          </div>

          <div className="business-info-grid">
            <div className="business-info-item">
              <Store />
              <div>
                <span>Business Name</span>
                <strong>{businessName}</strong>
              </div>
            </div>
            <div className="business-info-item">
              <BriefcaseBusiness />
              <div>
                <span>Business Type</span>
                <strong>{businessType}</strong>
              </div>
            </div>
            <div className="business-info-item">
              <MapPin />
              <div>
                <span>Selected Location</span>
                <strong>{locationName}</strong>
              </div>
            </div>
            <div className="business-info-item">
              <Building2 />
              <div>
                <span>City / District</span>
                <strong>{locationCity}</strong>
              </div>
            </div>
          </div>

          {locationRent > 0 && (
            <p className="location-rent-note">
              <Info size={15} />
              Selected location rent reference: {formatCurrency(locationRent)} / month.
              You can enter the rent you expect to pay in Monthly Financial Costs below.
            </p>
          )}
        </section>

        {/* 3. Initial Investment */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">03 / SETUP COST</span>
              <h2>Initial Investment</h2>
              <p>Enter the one-time amount required to start your business.</p>
            </div>
            <span className="section-icon"><Wallet /></span>
          </div>

          <div className="finance-panel investment-panel">
            <div className="investment-layout">
              <div className="investment-chart-column">
                <h3 className="panel-subtitle">Investment Breakdown</h3>
                <div className="investment-chart">
                  {investmentChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={investmentChartData} dataKey="amount" nameKey="name" innerRadius="56%" outerRadius="82%" paddingAngle={2}>
                          {investmentChartData.map((entry, index) => (
                            <Cell key={entry.name} fill={investmentChartColors[index % investmentChartColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Legend verticalAlign="bottom" height={54} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="investment-empty-chart">Enter investment amounts to view the breakdown.</div>
                  )}
                </div>
              </div>
              <div className="investment-fields-column">
                <h3 className="panel-subtitle">One-time Setup Costs</h3>
                <div className="finance-fields-grid">
                  {investmentFields.map((field) => (
                    <InputField
                      key={field.key}
                      label={field.label}
                      value={investment[field.key]}
                      onChange={(value) => updateInvestment(field.key, value)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="finance-total-row investment-total-row">
              <span>Total Initial Investment</span>
              <strong>{formatCurrency(calculations.totalInvestment)}</strong>
            </div>
          </div>
        </section>

        {/* 4. Customer Reach & Revenue Prediction */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">04 / CUSTOMER & SALES</span>
              <h2>Customer Reach, Revenue & Break-even Analysis</h2>
              <p>Estimate your revenue and profit, then see the customer count required to cover monthly costs.</p>
            </div>
            <span className="section-icon"><Users /></span>
          </div>

          <div className="finance-panel customer-break-even-panel">
            <div className="customer-break-even-layout">
              <div className="customer-revenue-side">
                <h3 className="panel-subtitle">Customer Reach & Revenue</h3>
                <div className="finance-fields-grid three-columns">
              <InputField
                label="Expected Daily Customers"
                value={revenue.customers}
                prefix={null}
                suffix="customers"
                onChange={(value) => updateRevenue('customers', value)}
              />
              <InputField
                label="Average Spend per Customer"
                value={revenue.averageBill}
                onChange={(value) => updateRevenue('averageBill', value)}
              />
              <InputField
                label="Working Days per Month"
                value={revenue.workingDays}
                prefix={null}
                suffix="days"
                onChange={(value) => updateRevenue('workingDays', value)}
              />
            </div>

            <div className="revenue-result-grid">
              <div className="revenue-result">
                <span>Daily Revenue</span>
                <strong>{formatCurrency(calculations.dailyRevenue)}</strong>
                <small>{formatNumber(calculations.dailyCustomers)} customers / day</small>
              </div>
              <div className="revenue-result">
                <span>Monthly Revenue</span>
                <strong>{formatCurrency(calculations.monthlyRevenue)}</strong>
                <small>{formatNumber(calculations.monthlyCustomers)} customers / month</small>
              </div>
              <div className="revenue-result">
                <span>Yearly Revenue</span>
                <strong>{formatCurrency(calculations.yearlyRevenue)}</strong>
                <small>{formatNumber(calculations.yearlyCustomers)} customers / year</small>
              </div>
                </div>
                <div className="customer-profit-summary">
                  <div><span>Monthly Operating Expenses</span><strong>{formatCurrency(calculations.monthlyOperatingExpenses)}</strong></div>
                  <div><span>Estimated Monthly Profit</span><strong className={calculations.monthlyProfit < 0 ? 'negative-value' : ''}>{formatCurrency(calculations.monthlyProfit)}</strong></div>
                </div>
              </div>
              <div className="customer-break-even-side">
                <h3 className="panel-subtitle">Break-even Customer Calculator</h3>
                <p className="break-even-description">Contribution per customer is your average bill minus the variable cost required to serve that customer.</p>
                <div className="break-even-metric">
                  <span>Contribution per Customer</span>
                  <strong>{formatCurrency(calculations.contributionPerCustomer)}</strong>
                </div>
                <div className="break-even-metric">
                  <span>Required Customers per Month</span>
                  <strong>{calculations.contributionPerCustomer > 0 ? formatNumber(calculations.breakEvenMonthlyCustomers) : 'Not available'}</strong>
                </div>
                <div className="break-even-metric">
                  <span>Required Customers per Day</span>
                  <strong>{calculations.contributionPerCustomer > 0 ? formatNumber(calculations.breakEvenDailyCustomers) : 'Not available'}</strong>
                </div>
                <div className="break-even-formula-box">
                  <strong>Break-even Formula</strong>
                  <span>Fixed Monthly Costs ÷ Contribution per Customer</span>
                  <small>Staff salaries are included in fixed costs. Variable costs are calculated separately.</small>
                </div>
                {calculations.contributionPerCustomer <= 0 && (
                  <p className="validation-message">Average bill must be higher than variable cost per customer to calculate break-even.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Monthly & Yearly Financial Analysis */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">05 / PROFITABILITY</span>
              <h2>Monthly & Yearly Financial Analysis</h2>
              <p>Review projected income, operating costs and estimated profit.</p>
            </div>
            <span className="section-icon"><IndianRupee /></span>
          </div>

          <div className="finance-panel">
            <h3 className="panel-subtitle">Monthly Financial Costs</h3>
            <div className="finance-fields-grid">
              {expenseFields.map((field) => (
                <InputField
                  key={field.key}
                  label={field.label}
                  value={expenses[field.key]}
                  onChange={(value) => updateExpense(field.key, value)}
                />
              ))}
              <InputField
                label="Variable Cost per Customer"
                value={expenses.variableCost}
                onChange={(value) => updateExpense('variableCost', value)}
              />
            </div>

            <div className="finance-total-row">
              <span>Monthly Fixed Expenses (excluding variable costs)</span>
              <strong>{formatCurrency(calculations.fixedMonthlyExpenses)}</strong>
            </div>

            <div className="analysis-table-wrap">
              <table className="analysis-table">
                <thead>
                  <tr>
                    <th>Financial Details</th>
                    <th>Monthly Estimate</th>
                    <th>Yearly Estimate</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Revenue</td>
                    <td>{formatCurrency(calculations.monthlyRevenue)}</td>
                    <td>{formatCurrency(calculations.yearlyRevenue)}</td>
                  </tr>
                  <tr>
                    <td>Fixed Expenses</td>
                    <td>{formatCurrency(calculations.fixedMonthlyExpenses)}</td>
                    <td>{formatCurrency(calculations.fixedMonthlyExpenses * 12)}</td>
                  </tr>
                  <tr>
                    <td>Variable Expenses</td>
                    <td>{formatCurrency(calculations.monthlyVariableCost)}</td>
                    <td>{formatCurrency(calculations.monthlyVariableCost * 12)}</td>
                  </tr>
                  <tr className="table-total-row">
                    <td>Total Operating Expenses</td>
                    <td>{formatCurrency(calculations.monthlyOperatingExpenses)}</td>
                    <td>{formatCurrency(calculations.yearlyExpenses)}</td>
                  </tr>
                  <tr className="table-profit-row">
                    <td>Estimated Net Operating Profit</td>
                    <td>{formatCurrency(calculations.monthlyProfit)}</td>
                    <td>{formatCurrency(calculations.yearlyProfit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="analysis-highlight-grid">
              <div>
                <span>Monthly Profit Margin</span>
                <strong>{calculations.profitMargin.toFixed(1)}%</strong>
              </div>
              <div>
                <span>Yearly Profit Margin</span>
                <strong>{calculations.profitMargin.toFixed(1)}%</strong>
              </div>
              <div>
                <span>Investment Recovery Estimate</span>
                <strong>
                  {calculations.recoveryMonths > 0
                    ? `${calculations.recoveryMonths.toFixed(1)} months`
                    : 'Not reached'}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Seasonal Revenue Forecast */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">06 / SEASONAL FORECAST</span>
              <h2>Seasonal Revenue Forecast</h2>
              <p>Test how festival and low-demand periods may affect yearly revenue.</p>
            </div>
            <span className="section-icon"><CalendarDays /></span>
          </div>

          <div className="finance-panel">
            <div className="season-input-grid">
              <div className="season-card festival-card">
                <span className="season-tag">HIGH DEMAND</span>
                <h3>Festival / Peak Season</h3>
                <InputField
                  label="Expected Revenue Increase"
                  value={season.festivalGrowth}
                  prefix={null}
                  suffix="%"
                  onChange={(value) => updateSeason('festivalGrowth', value)}
                />
                <InputField
                  label="Number of Months"
                  value={season.festivalMonths}
                  prefix={null}
                  suffix="months"
                  onChange={(value) => updateSeason('festivalMonths', value)}
                />
                <strong className="season-result">
                  {formatCurrency(calculations.festivalMonthlyRevenue)} / month
                </strong>
              </div>

              <div className="season-card low-season-card">
                <span className="season-tag">LOW DEMAND</span>
                <h3>Low-demand Season</h3>
                <InputField
                  label="Expected Revenue Reduction"
                  value={season.lowReduction}
                  prefix={null}
                  suffix="%"
                  onChange={(value) => updateSeason('lowReduction', value)}
                />
                <InputField
                  label="Number of Months"
                  value={season.lowMonths}
                  prefix={null}
                  suffix="months"
                  onChange={(value) => updateSeason('lowMonths', value)}
                />
                <strong className="season-result">
                  {formatCurrency(calculations.lowMonthlyRevenue)} / month
                </strong>
              </div>
            </div>

            <div className="season-summary">
              <div>
                <span>Normal Months</span>
                <strong>{calculations.normalMonths}</strong>
              </div>
              <div>
                <span>Festival Months</span>
                <strong>{calculations.festivalMonths}</strong>
              </div>
              <div>
                <span>Low-demand Months</span>
                <strong>{calculations.lowMonths}</strong>
              </div>
            </div>

            <div className="season-annual-result">
              <span>Estimated Seasonal Yearly Revenue</span>
              <strong>{formatCurrency(calculations.seasonalYearlyRevenue)}</strong>
              <small>
                Average monthly revenue across these seasonal assumptions:
                {' '}{formatCurrency(calculations.seasonalAverageMonthlyRevenue)}
              </small>
            </div>
            <p className="chart-footnote">
              The seasonal percentages and month counts are your assumptions.
              The remaining months are treated as normal-demand months.
            </p>
          </div>
        </section>

        {/* 7. Staff Salary Planner */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">07 / TEAM COST</span>
              <h2>Staff Salary Planner</h2>
              <p>Plan your team size and monthly salary requirements.</p>
            </div>
            <span className="section-icon"><Users /></span>
          </div>

          <div className="finance-panel">
            <div className="staff-table-wrap">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Staff Role</th>
                    <th>Number of Staff</th>
                    <th>Salary per Person</th>
                    <th>Monthly Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <input
                          className="staff-role-input"
                          value={member.role}
                          onChange={(event) =>
                            updateStaff(member.id, 'role', event.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="finance-number-input"
                          type="number"
                          min="0"
                          value={member.count}
                          onChange={(event) =>
                            updateStaff(member.id, 'count', event.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="finance-number-input"
                          type="number"
                          min="0"
                          value={member.salary}
                          onChange={(event) =>
                            updateStaff(member.id, 'salary', event.target.value)
                          }
                        />
                      </td>
                      <td className="staff-row-total">
                        {formatCurrency(member.count * member.salary)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="remove-staff-button"
                          onClick={() => removeStaffRole(member.id)}
                          aria-label={`Remove ${member.role}`}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="staff-footer">
              <button type="button" className="add-staff-button" onClick={addStaffRole}>
                + Add Staff Role
              </button>
              <div className="staff-total">
                <span>Total Monthly Staff Salary</span>
                <strong>{formatCurrency(calculations.totalStaffSalary)}</strong>
              </div>
            </div>
            <p className="chart-footnote">
              Staff salary total is automatically included in monthly fixed
              expenses. Do not enter the same salary again under other expenses.
            </p>
          </div>
        </section>

        {/* 8. Investment & Profit Analysis: Current vs Projected Business */}
        <section className="finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">08 / BUSINESS SCENARIOS</span>
              <h2>Investment & Profit Analysis: Current vs Projected Business</h2>
              <p>Compare your existing business performance with the projected results after the planned investment.</p>
            </div>
            <span className="section-icon"><TrendingUp /></span>
          </div>

          <div className="finance-panel scenario-panel">
            <div className="business-comparison-setup">
              <div className="investment-summary-panel">
                <span className="scenario-overline">YOUR PLANNED INVESTMENT</span>
                <h3>Investment required</h3>
                <strong>{formatCurrency(calculations.totalInvestment)}</strong>
                <p className="chart-footnote">Total is calculated automatically from the eight investment amounts listed below.</p>
                <div className="investment-summary-list">
                  {investmentFields.map((field) => (
                    <div key={field.key}><span>{field.label}</span><b>{formatCurrency(Number(investment[field.key] || 0))}</b></div>
                  ))}
                </div>
              </div>
              <div className="current-business-entry">
                <span className="scenario-overline">CURRENT BUSINESS PERFORMANCE</span>
                <h3>Enter your actual business details</h3>
                <p>Use your existing business's average figures. Monthly expenses should include staff, rent, utilities, stock and all other operating costs.</p>
                <div className="current-business-input-grid">
                  <InputField label="Current Daily Customers" value={currentBusiness.dailyCustomers} prefix={null} suffix="customers" onChange={(value) => updateCurrentBusiness('dailyCustomers', value)} />
                  <InputField label="Current Average Bill" value={currentBusiness.averageBill} onChange={(value) => updateCurrentBusiness('averageBill', value)} />
                  <InputField label="Working Days per Month" value={currentBusiness.workingDays} prefix={null} suffix="days" onChange={(value) => updateCurrentBusiness('workingDays', value)} />
                  <InputField label="Actual Monthly Operating Expenses" value={currentBusiness.monthlyExpenses} onChange={(value) => updateCurrentBusiness('monthlyExpenses', value)} />
                </div>
                <p className="chart-footnote">If this is a new business, keep daily customers, average bill and expenses at 0. The comparison will show your projected business only.</p>
              </div>
            </div>

            <div className="scenario-cards-grid">
              {businessScenarios.map((scenario) => (
                <button
                  type="button"
                  key={scenario.id}
                  className={`scenario-card scenario-${scenario.tone} ${
                    selectedScenario === scenario.id ? 'is-selected' : ''
                  }`}
                  onClick={() => setSelectedScenario(scenario.id)}
                  aria-pressed={selectedScenario === scenario.id}
                >
                  <span className="scenario-card-top">
                    <span className="scenario-number">
                      {scenario.id === 'current' ? '01' :
                        scenario.id === 'growth' ? '02' :
                        scenario.id === 'expansion' ? '03' : '04'}
                    </span>
                    <span className="scenario-select-indicator">
                      {selectedScenario === scenario.id ? 'Selected' : 'View scenario'}
                    </span>
                  </span>
                  <strong className="scenario-card-title">{scenario.name}</strong>
                  <span className="scenario-card-description">{scenario.description}</span>
                  <span className={`scenario-card-profit ${scenario.profit < 0 ? 'negative-value' : ''}`}>
                    {formatCurrency(scenario.profit)}
                  </span>
                  <span className="scenario-card-caption">Estimated monthly profit</span>
                  <span className="scenario-card-footer">
                    {scenario.customerChange > 0 ? '+' : ''}{scenario.customerChange}% customers
                    <span>•</span>
                    {scenario.fixedCostChange > 0 ? '+' : ''}{scenario.fixedCostChange}% fixed costs
                  </span>
                </button>
              ))}
            </div>

            <div className="scenario-detail">
              <div className="scenario-detail-heading">
                <div>
                  <span className="scenario-overline">SELECTED BUSINESS SCENARIO</span>
                  <h3>{activeScenario.name}</h3>
                  <p>{activeScenario.description}</p>
                </div>
                <span className={`scenario-status scenario-status-${activeScenario.tone}`}>
                  {activeScenario.profit > 0 ? 'Operating profit' :
                    activeScenario.profit < 0 ? 'Operating loss' : 'Break-even'}
                </span>
              </div>

              <div className="scenario-metrics-grid">
                <div>
                  <span>Monthly Revenue</span>
                  <strong>{formatCurrency(activeScenario.revenue)}</strong>
                </div>
                <div>
                  <span>Monthly Expenses</span>
                  <strong>{formatCurrency(activeScenario.expenses)}</strong>
                </div>
                <div>
                  <span>Monthly Net Operating Profit</span>
                  <strong className={activeScenario.profit < 0 ? 'negative-value' : ''}>
                    {formatCurrency(activeScenario.profit)}
                  </strong>
                </div>
                <div>
                  <span>Profit Margin</span>
                  <strong>{activeScenario.margin.toFixed(1)}%</strong>
                </div>
                <div>
                  <span>Estimated Customers / Month</span>
                  <strong>{formatNumber(activeScenario.customers)}</strong>
                </div>
                <div>
                  <span>Investment Recovery</span>
                  <strong>
                    {activeScenario.recoveryMonths !== null
                      ? `${activeScenario.recoveryMonths.toFixed(1)} months`
                      : 'Not reached'}
                  </strong>
                </div>
              </div>

              <div className="business-comparison-grid">
                <div className="business-comparison-card current">
                  <span className="comparison-card-label">CURRENT BUSINESS</span>
                  <h4>Existing performance</h4>
                  <div className="business-comparison-metrics">
                    <div><span>Customers / month</span><strong>{formatNumber(currentBusinessMetrics.monthlyCustomers)}</strong></div>
                    <div><span>Monthly Revenue</span><strong>{formatCurrency(currentBusinessMetrics.monthlyRevenue)}</strong></div>
                    <div><span>Monthly Expenses</span><strong>{formatCurrency(currentBusinessMetrics.monthlyExpenses)}</strong></div>
                    <div><span>Monthly Profit</span><strong className={currentBusinessMetrics.monthlyProfit < 0 ? 'negative-value' : ''}>{formatCurrency(currentBusinessMetrics.monthlyProfit)}</strong></div>
                  </div>
                </div>
                <div className="business-comparison-card projected">
                  <span className="comparison-card-label">AFTER INVESTMENT</span>
                  <h4>{activeScenario.name}</h4>
                  <div className="business-comparison-metrics">
                    <div><span>Customers / month</span><strong>{formatNumber(activeScenario.customers)}</strong></div>
                    <div><span>Monthly Revenue</span><strong>{formatCurrency(activeScenario.revenue)}</strong></div>
                    <div><span>Monthly Expenses</span><strong>{formatCurrency(activeScenario.expenses)}</strong></div>
                    <div><span>Monthly Profit</span><strong className={activeScenario.profit < 0 ? 'negative-value' : ''}>{formatCurrency(activeScenario.profit)}</strong></div>
                  </div>
                </div>
                <div className="business-profit-difference">
                  <span>Monthly Profit Change After Investment</span>
                  <strong className={additionalMonthlyProfit < 0 ? 'negative-value' : ''}>
                    {additionalMonthlyProfit > 0 ? '+' : ''}{formatCurrency(additionalMonthlyProfit)}
                  </strong>
                  <small>Projected scenario profit minus current business profit.</small>
                  <div className="additional-recovery-note">
                    <span>Recovery using additional profit only</span>
                    <strong>
                      {additionalInvestmentRecoveryMonths !== null
                        ? `${additionalInvestmentRecoveryMonths.toFixed(1)} months`
                        : 'Not reached'}
                    </strong>
                    <small>
                      This is a conservative comparison. It uses only the increase in monthly profit,
                      not the full projected monthly profit.
                    </small>
                  </div>
                </div>
              </div>

              <div className="scenario-actions-block">
                <div className="scenario-actions-title">
                  <span className="scenario-overline">RECOMMENDED NEXT STEPS</span>
                  <h4>Actions for this scenario</h4>
                </div>
                <ol>
                  {activeScenario.actions.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ol>
              </div>

              <div className="scenario-outcome">
                <div>
                  <span>12-month operating profit estimate</span>
                  <strong className={activeScenario.yearlyProfit < 0 ? 'negative-value' : ''}>
                    {formatCurrency(activeScenario.yearlyProfit)}
                  </strong>
                </div>
                <p>
                  If this scenario's monthly conditions continue for 12 months,
                  this is the estimated operating profit before tax and financing costs.
                </p>
              </div>
            </div>

            <div className="chart-heading comparison-chart-heading">
              <div>
                <h3>Compare all four scenarios</h3>
                <p>Estimated monthly operating profit using your current calculator inputs.</p>
              </div>
            </div>
            <div className="finance-chart comparison-chart scenario-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={scenarioChartData}
                  margin={{ top: 12, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="scenario" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${formatNumber(value)}`}
                  />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="profit" name="Monthly Operating Profit" fill="#727653" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="chart-footnote">
              Scenario assumptions: Growth = 20% more customers and 5% higher fixed costs;
              Expansion = 40% more customers and 20% higher fixed costs; Risk = 25% fewer
              customers with fixed costs unchanged. Variable costs change with customer
              volume. These are planning assumptions, not guaranteed outcomes.
            </p>
          </div>
        </section>

        {/* 9. Save Financial Plan & Continue to Reports */}
        <section className="finance-section final-finance-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">09 / COMPLETE YOUR PLAN</span>
              <h2>Save Financial Plan & Continue to Reports</h2>
              <p>Save your financial assumptions before opening your business reports.</p>
            </div>
            <span className="section-icon"><Save /></span>
          </div>

          <div className="save-plan-panel">
            <div className="save-plan-copy">
              <span className="save-plan-icon"><BadgeIndianRupee /></span>
              <div>
                <h3>Your financial plan is ready</h3>
                <p>
                  Save your current investment, expenses, customer reach,
                  seasonal forecast and profit estimates.
                </p>
                {isSaved && (
                  <span className="saved-status">
                    <CheckCircle2 size={16} />
                    Financial plan saved to your account
                  </span>
                )}
                {apiStatus && <p className="chart-footnote">{apiStatus}</p>}
              </div>
            </div>

            <div className="save-plan-actions">
              <button type="button" className="finance-reset-button" onClick={handleReset}>
                <RotateCcw size={17} />
                Reset Values
              </button>
              <button
                type="button"
                className="finance-save-button"
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save size={17} />
                {isSaving ? 'Saving...' : 'Save Financial Plan'}
              </button>
              <button
  type="button"
  className="finance-continue-button"
  onClick={() => {
    if (!isSaved) {
      window.alert('Please save your financial plan before continuing.')
      return
    }
    navigate('/business-designer')
  }}
  disabled={!isSaved}
>
  Continue to Business Designer
  <ArrowRight size={17} />
</button>
            </div>
          </div>

          <p className="finance-disclaimer">
            <Info size={16} />
            Financial projections are estimates based on the values you enter.
            Actual revenue and profit may differ due to customer demand,
            location, competition, operating costs, seasonality, taxes and
            other business conditions. These estimates are not a guarantee
            of business performance.
          </p>
        </section>
      </div>
    </div>
  )
}

export default FinancialCalculator