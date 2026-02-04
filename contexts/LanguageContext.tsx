
import React, { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Language } from '../types';

interface Translations {
  [key: string]: {
    [lang in Language]: string;
  };
}

const translations: Translations = {
  // Navigation
  nav_home: { en: 'Home', es: 'Inicio' },
  nav_budget: { en: 'Budget', es: 'Presupuesto' },
  nav_goals: { en: 'Goals', es: 'Metas' },
  nav_debt: { en: 'Debt', es: 'Deudas' },
  nav_insights: { en: 'Insights', es: 'Análisis' },
  nav_settings: { en: 'Settings', es: 'Ajustes' },

  // Header
  header_greeting: { en: 'Hi, {name}', es: 'Hola, {name}' },
  header_logout: { en: 'Logout', es: 'Cerrar Sesión' },
  header_previous_month: { en: 'Previous month', es: 'Mes anterior' },
  header_next_month: { en: 'Next month', es: 'Mes siguiente' },
  guest: { en: 'Guest', es: 'Invitado' },

  // Auth Page
  auth_welcome: { en: 'Welcome to Mango', es: 'Bienvenido a Mango' },
  auth_greeting: { en: 'Hi, {name}', es: 'Hola, {name}' },
  auth_welcome_back: { en: 'Welcome back! Please sign in to manage your mangos.', es: '¡Bienvenido de vuelta! Inicia sesión para cuidar tus mangos.' },
  auth_subtitle: { en: 'Give a purpose to every mango.', es: 'Dale un propósito a cada mango.' },
  auth_signin_join: { en: 'Sign in or Join a Household', es: 'Inicia sesión o únete a un hogar' },
  auth_signin_button: { en: 'Harvest Now', es: 'Cosechar Ahora' },
  auth_or: { en: 'OR', es: 'O' },
  auth_guest_button: { en: 'Try Mango as Guest', es: 'Probar Mango como Invitado' },
  auth_terms_prefix: { en: 'By continuing, you agree to our', es: 'Al continuar, aceptas nuestra' },
  
  // Budget Summary
  summary_income: { en: 'Monthly Mangos', es: 'Mangos del Mes' },
  summary_planned: { en: 'Planned', es: 'Planeado' },
  summary_spent: { en: 'Spent', es: 'Gastado' },
  summary_daily_avg: { en: 'Daily Avg.', es: 'Prom. Diario' },
  summary_left_to_budget: { en: 'Mangos to Assign', es: 'Mangos por Asignar' },

  // Home Page
  home_quick_add: { en: 'Quick Add', es: 'Añadir Rápido' },
  home_recent_transactions: { en: 'Recent Mangos', es: 'Mangos Recientes' },
  home_no_transactions: { en: 'No mangos spent this month yet.', es: 'Aún no has gastado mangos este mes.' },

  // Insights Page
  insights_title: { en: 'Mango Analytics', es: 'Analítica de Mangos' },
  ai_analysis_title: { en: 'AI Financial Analysis', es: 'Análisis con IA' },
  spending_breakdown_title: { en: 'Where are your mangos going?', es: '¿A dónde se van tus mangos?' },
  income_vs_spent_title: { en: 'Income vs. Spending', es: 'Ingresos vs. Gastos' },

  // Budget Page
  budget_smart_add: { en: 'Where did that mango go?', es: '¿En qué se fue ese mango?' },
  budget_categories: { en: 'Budget Categories', es: 'Categorías' },
  new_category_name: { en: 'New Category Name', es: 'Nombre de nueva categoría' },
  add_category: { en: 'Add Category', es: 'Añadir Categoría' },
  no_categories_yet: { en: 'Plant your first category! You don\'t have any spending categories yet.', es: '¡Siembra tu primera categoría! No tienes categorías de gasto aún.' },
  upcoming_planned_expenses: { en: 'Upcoming Planned Expenses', es: 'Próximos Gastos Planeados' },
  no_upcoming_planned_expenses: { en: 'No upcoming planned expenses.', es: 'No hay gastos planeados pronto.' },

  // Debt Page
  debt_add_debt: { en: 'Add a Debt', es: 'Añadir una Deuda' },
  debt_my_debts: { en: 'My Debts', es: 'Mis Deudas' },
  debt_name: { en: 'Debt Name', es: 'Nombre de la Deuda' },
  debt_name_placeholder: { en: 'e.g. Credit Card', es: 'ej. Tarjeta de Crédito' },
  debt_due_day: { en: 'Due Day', es: 'Día de Pago' },
  debt_balance: { en: 'Remaining Balance', es: 'Saldo Pendiente' },
  debt_apr: { en: 'APR (%)', es: 'Tasa Anual (%)' },
  debt_min_payment: { en: 'Min. Payment', es: 'Pago Mínimo' },
  debt_add_button: { en: 'Add Debt Account', es: 'Añadir Cuenta de Deuda' },
  debt_remaining_balance: { en: 'Remaining Balance', es: 'Saldo Restante' },
  debt_no_debts: { en: 'No debts to display.', es: 'No hay deudas para mostrar.' },
  debt_create_plan: { en: 'Create Payoff Plan', es: 'Crear Plan de Pago' },
  debt_strategy: { en: 'Strategy', es: 'Estrategia' },
  debt_snowball: { en: 'Snowball', es: 'Bola de Nieve' },
  debt_avalanche: { en: 'Avalanche', es: 'Avalancha' },
  debt_extra_payment: { en: 'Monthly Extra Payment', es: 'Pago Extra Mensual' },
  debt_generate_plan: { en: 'Generate Plan', es: 'Generar Plan' },
  debt_your_plan: { en: 'Your Payoff Plan', es: 'Tu Plan de Pago' },
  debt_free_in: { en: 'Debt Free In', es: 'Libre de Deuda en' },
  debt_total_interest: { en: 'Total Interest', es: 'Interés Total' },
  debt_payoff_date: { en: 'Payoff Date', es: 'Fecha de Pago Final' },
  debt_months: { en: 'Months', es: 'Meses' },
  debt_interest_accrued: { en: 'Interest Accrued', es: 'Interés Acumulado' },
  debt_payment_history: { en: 'Payment History', es: 'Historial de Pagos' },
  debt_reminders: { en: 'Payment Reminders', es: 'Recordatorios de Pago' },
  debt_reminders_desc: { en: 'Enable alerts for upcoming due dates', es: 'Activar alertas para próximas fechas de pago' },
  debt_payment_due_soon: { en: 'Payment due soon!', es: '¡Pago vence pronto!' },
  debt_due_in_days: { en: '{name} is due in {days} days.', es: '{name} vence en {days} días.' },
  debt_due_today: { en: '{name} is due today!', es: '¡{name} vence hoy!' },

  // Goals Page
  goals_my_goals: { en: 'My Harvests', es: 'Mis Cosechas' },
  goals_active: { en: 'Active Harvests', es: 'Cosechas Activas' },
  goals_add_goal: { en: '+ New Goal', es: '+ Nueva Meta' },
  goals_empty_title: { en: 'What are you saving for?', es: '¿Para qué estás ahorrando?' },
  goals_empty_subtitle: { en: 'Start your first harvest today!', es: '¡Comienza tu primera cosecha hoy!' },
  goal_completed: { en: '🎉 Harvested!', es: '🎉 ¡Cosechado!' },
  delete_goal_confirm: { en: 'Are you sure you want to delete this harvest?', es: '¿Estás seguro de que quieres eliminar esta cosecha?' },
  goal_past_due: { en: 'Past Due', es: 'Vencido' },
  goal_needs_attention: { en: 'Needs Attention', es: 'Necesita Atención' },
  goal_keep_it_up: { en: 'Keep it up!', es: '¡Sigue así!' },
  contribution_history: { en: 'Contribution History', es: 'Historial de Aportes' },
  no_contributions_yet: { en: 'No contributions yet.', es: 'Aún no hay aportes.' },
  add_contribution_title: { en: 'Add Contribution', es: 'Añadir Aporte' },
  add_contribution_for_goal: { en: 'Adding to:', es: 'Añadiendo a:' },
  select_icon: { en: 'Select Icon', es: 'Seleccionar Icono' },
  edit_goal_title: { en: 'Edit Harvest', es: 'Editar Cosecha' },
  create_goal_title: { en: 'Create New Harvest', es: 'Crear Nueva Cosecha' },
  goal_name: { en: 'Harvest Name', es: 'Nombre de la Cosecha' },
  goal_name_placeholder: { en: 'e.g. New Truck', es: 'ej. Camioneta Nueva' },
  target_amount: { en: 'Target Amount', es: 'Monto Meta' },
  target_date: { en: 'Target Date', es: 'Fecha Meta' },
  icon: { en: 'Icon', es: 'Icono' },
  save_goal: { en: 'Save Harvest', es: 'Guardar Cosecha' },
  
  // Settings Page
  settings_title: { en: 'Mango Settings', es: 'Ajustes' },
  settings_appearance: { en: 'Appearance', es: 'Apariencia' },
  settings_theme_color: { en: 'Theme Color', es: 'Color del Tema' },
  settings_show_decimals: { en: 'Show Decimals', es: 'Mostrar Decimales' },
  settings_currency: { en: 'Currency', es: 'Moneda' },
  settings_currency_symbol: { en: 'Symbol', es: 'Símbolo' },
  settings_currency_position: { en: 'Position', es: 'Posición' },
  settings_prefix: { en: 'Prefix', es: 'Prefijo' },
  settings_suffix: { en: 'Suffix', es: 'Sufijo' },
  settings_profile: { en: 'Profile', es: 'Perfil' },
  settings_display_name: { en: 'Display Name', es: 'Nombre a Mostrar' },
  settings_save_changes: { en: 'Save Changes', es: 'Guardar Cambios' },
  settings_language: { en: 'Language', es: 'Idioma' },

  // General Components
  cancel: { en: 'Cancel', es: 'Cancelar' },
  add: { en: 'Add', es: 'Añadir' },
  delete: { en: 'Delete', es: 'Eliminar' },
  edit: { en: 'Edit', es: 'Editar' },
  complete: { en: 'Complete', es: 'Completar' },
  
  // Deletion Modals
  delete_category_title: { en: 'Delete Category', es: 'Eliminar Categoría' },
  delete_transaction_title: { en: 'Delete Transaction', es: 'Eliminar Transacción' },
  delete_transaction_confirm: { en: 'Are you sure you want to delete this expense? This action cannot be undone.', es: '¿Estás seguro de que deseas eliminar este gasto? Esta acción no se puede deshacer.' },

  // Income Manager
  income_sources: { en: 'Mango Sources', es: 'Fuentes de Mangos' },
  total_income: { en: 'Total Mangos', es: 'Mangos Totales' },
  add_new_source: { en: 'Add New Source', es: 'Añadir Nueva Fuente' },
  source_name_placeholder: { en: 'Source name (e.g., Salary)', es: 'Nombre (ej. Salario)'},
  amount: { en: 'Amount', es: 'Cantidad' },
  add_income: { en: 'Ingresa tus mangos del mes', es: 'Ingresa tus mangos del mes' },
  no_income_sources: { en: 'No mango sources added.', es: 'No hay fuentes de mangos añadidas.' },

  // Category Item
  planned_expenses: { en: 'Planned Expenses', es: 'Gastos Planeados' },
  transactions: { en: 'Spent Mangos', es: 'Mangos Gastados' },
  remaining: { en: 'Remaining', es: 'Restante' },

  // Financial Coach
  financial_coach_title: { en: 'Mango Coach', es: 'Coach Mango' },
  refresh_advice: { en: 'Refresh Advice', es: 'Refrescar Consejos' },
  coach_start_budgeting: { en: 'Start harvesting! Add your first income source.', es: '¡Empieza a cosechar! Agrega tus primeros mangos.' },
  coach_add_transactions: { en: 'Log some expenses to get tailored Mango advice.', es: 'Agrega algunos gastos para que el Coach Mango te de consejos.' },
  
  // Charts
  spending_overview: { en: 'Spending Overview', es: 'Resumen de Gastos' },
  no_spending_to_display: { en: 'No spending to display yet.', es: 'No hay gastos que mostrar aún.' },
  spending_trend: { en: 'Spending Trend', es: 'Tendencia de Gasto' },
  budget_pace: { en: 'Budget Pace', es: 'Ritmo del Presupuesto' },
  plan_budget_to_see_trend: { en: 'Plan your budget to see the trend.', es: 'Planea tu presupuesto para ver la tendencia.' },
  monthly_spending_trends: { en: 'Monthly Trends', es: 'Tendencias Mensuales' },
  not_enough_data_for_trend: { en: 'Not enough data for trends yet.', es: 'Aún no hay datos suficientes.' },
  chart_total_spent: { en: 'Total Spent', es: 'Total Gastado' },
  chart_total_planned: { en: 'Total Planned', es: 'Total Planeado' },
  day: { en: 'Day', es: 'Día' },

  // Goal Card
  goal_on_track: { en: '👍 Growing well', es: '👍 Creciendo bien' },

  // Goal Form Modal
  monthly_contribution_recommendation: { en: 'To reach your harvest, save about {amount} each month.', es: 'Para lograr tu cosecha, ahorra unos {amount} cada mes.' },

  // Privacy Policy
  privacy_title: { en: 'Mango Privacy', es: 'Privacidad de Mango' },
  privacy_policy_link: { en: 'Privacy Policy', es: 'Política de Privacidad' },
  privacy_last_updated: { en: 'Last Updated:', es: 'Última actualización:' },
  privacy_close: { en: 'Close', es: 'Cerrar' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, replacements?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useLocalStorage<Language>('language', 'es');

  const t = (key: string, replacements?: Record<string, string>): string => {
    let translation = translations[key]?.[language] || key;
    if (replacements) {
        Object.keys(replacements).forEach(rKey => {
            translation = translation.replace(`{${rKey}}`, replacements[rKey]);
        });
    }
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
