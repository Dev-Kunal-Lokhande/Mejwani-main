import React, { useState, useEffect } from 'react';
import { formatDateDDMMYYYY } from '../../../utils/dateFormatter';
import { 
  DollarSign, 
  ShoppingBag, 
  Table, 
  Users, 
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Utensils,
  Calendar,
  Download,
  ChevronDown,
  ChevronUp,
  FileText,
  X,
  RefreshCw,
  AlertCircle,
  Languages
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import AdminLayout from '../../../shared/layouts/AdminLayout';
import { useTheme } from '../../../shared/context/ThemeContext';
import { API_BASE } from '../../../shared/services/apiBase';

// Auto-attach JWT token to every axios request from this page
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('mejwani_admin_jwt');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

const TRANSLATIONS = {
  en: {
    dashboardTitle: 'AI Analytics Dashboard',
    dashboardSubtitle: 'Real-time performance and smart insights',
    reportsBtn: 'Reports',
    timeframes: { today: 'Today', week: 'Week', month: 'Month', year: 'Year' },
    todaySales: "Today's Sales",
    weeklySales: 'Weekly Sales',
    monthlySales: 'Monthly Sales',
    yearlySales: 'Yearly Sales',
    vsLastPeriod: 'vs last period',
    revenueTrend: 'Revenue Trend',
    revenueSubtitle: 'Hotel vs Parcel performance',
    dineIn: 'Dine-in',
    parcel: 'Parcel',
    revenueSplit: 'Revenue Split',
    smartInsights: 'Smart Insights',
    topSellingItems: 'Top Selling Items',
    itemName: 'Item Name',
    orders: 'Orders',
    revenue: 'Revenue',
    popularity: 'Popularity',
    noDataTimeframe: 'No data available for this timeframe',
    peakHours: 'Peak Hours Analysis',
    operationsPulse: 'Operations Pulse',
    live: 'LIVE',
    activeTables: 'Active Tables',
    kitchenQueue: 'Kitchen Queue',
    pending: 'pending',
    staffOnline: 'Staff Online',
    itemSalesReport: 'Item Sales Report',
    itemSalesSubtitle: 'View and download category-wise item sales reports within custom ranges',
    to: 'to',
    generateReport: 'Generate Report',
    loading: 'Loading...',
    exportPdf: 'Export PDF',
    grandTotalRevenue: 'Grand Total Revenue',
    aggregatedCategories: 'Aggregated across all food categories',
    dishName: 'Dish Name',
    quantity: 'Quantity',
    totalPrice: 'Total Price',
    subtotal: 'Subtotal',
    itemsCount: 'items',
    fromDate: 'From Date',
    toDate: 'To Date',
    runReport: 'Run Report',
    downloadPdf: 'Download PDF',
    close: 'Close',
    filterExportMetrics: 'Filter and export operational metrics',
    reportMenu: {
      'daily-sales': 'Daily Sales Report',
      'day-end': 'Day-End Summary',
      'payment-summary': 'Payment Summary',
      'item-wise': 'Item-wise Sales',
      'category-wise': 'Category-wise Sales',
      'captain-performance': 'Captain Performance',
      'customer-visits': 'Customer Visit Report'
    }
  },
  mr: {
    dashboardTitle: 'AI ॲनालिटिक्स डॅशबोर्ड',
    dashboardSubtitle: 'रिअल-टाइम कामगिरी आणि स्मार्ट विश्लेषण',
    reportsBtn: 'रिपोर्ट्स',
    timeframes: { today: 'आज', week: 'आठवडा', month: 'महिना', year: 'वर्ष' },
    todaySales: 'आजची विक्री',
    weeklySales: 'साप्ताहिक विक्री',
    monthlySales: 'मासिक विक्री',
    yearlySales: 'वार्षिक विक्री',
    vsLastPeriod: 'मागील कालावधीच्या तुलनेत',
    revenueTrend: 'उत्पन्नाचा कल (Revenue Trend)',
    revenueSubtitle: 'हॉटेल डायनिंग विरुद्ध पार्सल कामगिरी',
    dineIn: 'डायनिंग (हॉटेल)',
    parcel: 'पार्सल',
    revenueSplit: 'उत्पन्न विभागणी',
    smartInsights: 'स्मार्ट इनसाइट्स',
    topSellingItems: 'सर्वाधिक विकले जाणारे पदार्थ',
    itemName: 'पदार्थाचे नाव',
    orders: 'ऑर्डर्स',
    revenue: 'उत्पन्न',
    popularity: 'लोकप्रियता',
    noDataTimeframe: 'या कालावधीसाठी डेटा उपलब्ध नाही',
    peakHours: 'गर्दीच्या वेळांचे विश्लेषण (Peak Hours)',
    operationsPulse: 'लाइव्ह कामकाज स्थिती',
    live: 'लाइव्ह',
    activeTables: 'सक्रिय टेबल्स',
    kitchenQueue: 'किचन रांग',
    pending: 'प्रलंबित',
    staffOnline: 'उपस्थित स्टाफ',
    itemSalesReport: 'पदार्थनिहाय विक्री अहवाल',
    itemSalesSubtitle: 'निवडलेल्या तारखेनुसार श्रेणीनिहाय विक्री अहवाल पहा आणि PDF डाउनलोड करा',
    to: 'ते',
    generateReport: 'अहवाल तयार करा',
    loading: 'लोड होत आहे...',
    exportPdf: 'PDF डाउनलोड करा',
    grandTotalRevenue: 'एकूण उत्पन्न (Grand Total)',
    aggregatedCategories: 'सर्व खाद्य श्रेणींची एकत्रित बेरीज',
    dishName: 'पदार्थाचे नाव',
    quantity: 'नग (Quantity)',
    totalPrice: 'एकूण रक्कम',
    subtotal: 'उप-बेरीज',
    itemsCount: 'पदार्थ',
    fromDate: 'पासून (From)',
    toDate: 'पर्यंत (To)',
    runReport: 'रिपोर्ट पहा',
    downloadPdf: 'PDF डाउनलोड करा',
    close: 'बंद करा',
    filterExportMetrics: 'तारीख निवडून अहवाल पहा आणि PDF डाउनलोड करा',
    reportMenu: {
      'daily-sales': 'दैनंदिन विक्री अहवाल',
      'day-end': 'दिवसअखेर सारांश (Day-End)',
      'payment-summary': 'पेमेंट पद्धत सारांश',
      'item-wise': 'पदार्थनिहाय विक्री',
      'category-wise': 'श्रेणीनिहाय विक्री',
      'captain-performance': 'कॅप्टन कामगिरी अहवाल',
      'customer-visits': 'ग्राहक भेट अहवाल'
    }
  }
};

// Translate backend Smart Insights sentences into Marathi when lang === 'mr'
const translateInsight = (text, lang) => {
  if (lang !== 'mr' || !text) return text;
  if (text.includes('No orders recorded yet today')) {
    return 'आज अद्याप कोणतीही ऑर्डर नोंदवली गेलेली नाही. सेवेसाठी सज्ज!';
  }
  const todayMatch = text.match(/Today you processed (\d+) orders worth ₹(\d+)/);
  if (todayMatch) {
    return `आज तुम्ही ₹${todayMatch[2]} किमतीच्या एकूण ${todayMatch[1]} ऑर्डर्स पूर्ण केल्या आहेत.`;
  }
  const monthMatch = text.match(/Monthly revenue stands at ₹(\d+)/);
  if (monthMatch) {
    return `सक्रिय कामकाजातून या महिन्याचे एकूण उत्पन्न ₹${monthMatch[1]} इतके झाले आहे.`;
  }
  if (text.includes('Track peak hours below')) {
    return 'किचन आणि कॅप्टन स्टाफचे योग्य नियोजन करण्यासाठी खालील गर्दीच्या वेळा (Peak Hours) तपासा.';
  }
  return text;
};

// HTML escaping helper for safe PDF print template rendering
const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Option A: Branded Print-to-PDF Clean Sheet matching Super Admin PDF layout
const printBrandedPdf = ({
  brandTitle = 'Mejwani Command Center',
  reportTitle = 'Analytics Report',
  reportType = 'Operational & Sales Report',
  hotelSubtitle = 'Mejwani Hotel — Analytics & Reporting',
  dateRangeText = '',
  totalRecordsCount = null,
  headers = [],
  rows = [],
}) => {
  const generatedOn = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const safeRows = Array.isArray(rows) ? rows : [];
  const recordCount = totalRecordsCount !== null ? totalRecordsCount : safeRows.length;

  const printWindow = window.open('', '_blank', 'width=960,height=800');
  if (!printWindow) {
    alert('Please allow pop-ups in your browser to generate and download the PDF report.');
    return;
  }

  const tableHeadersHtml = headers
    .map((h) => `<th>${escapeHtml(h)}</th>`)
    .join('');

  const tableBodyHtml =
    safeRows.length > 0
      ? safeRows
          .map((rowObj) => {
            const cells = Array.isArray(rowObj) ? rowObj : rowObj.cells || [];
            const rowClass = !Array.isArray(rowObj) && rowObj.highlight ? ` class="${rowObj.highlight}"` : '';
            return `<tr${rowClass}>${cells
              .map((cell, idx) => {
                const alignClass = idx === cells.length - 1 ? ' class="num"' : '';
                return `<td${alignClass}>${escapeHtml(cell)}</td>`;
              })
              .join('')}</tr>`;
          })
          .join('')
      : `<tr><td colspan="${headers.length}" class="empty-row">No records found for the selected date range.</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(reportTitle)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #e5e7eb;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px;
      color: #111827;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #ffffff;
      border: 2px solid #ff6b00;
      padding: 18px;
      min-height: 1050px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .header-box {
      background: #fff7ed;
      border: 1px solid #fed7aa;
      padding: 16px 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .header-left {
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }
    .logo-badge {
      width: 44px;
      height: 44px;
      background: #ff6b00;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 900;
      font-size: 20px;
      flex-shrink: 0;
    }
    .brand-kicker {
      color: #ea580c;
      font-weight: 800;
      font-size: 13px;
      line-height: 1.25;
    }
    .report-title {
      font-size: 18px;
      font-weight: 800;
      color: #111827;
      margin-top: 2px;
      line-height: 1.25;
    }
    .report-meta-sub {
      font-size: 11px;
      color: #4b5563;
      margin-top: 6px;
      line-height: 1.45;
    }
    .header-right {
      text-align: right;
      font-size: 11px;
      color: #374151;
      flex-shrink: 0;
    }
    .gen-label {
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #6b7280;
      text-transform: uppercase;
    }
    .gen-time {
      font-weight: 700;
      color: #111827;
      margin-top: 2px;
    }
    .total-rec {
      margin-top: 8px;
      font-size: 10px;
      color: #4b5563;
      font-weight: 600;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 12px;
    }
    thead th {
      background: #ff6b00;
      color: #ffffff;
      font-weight: 700;
      text-align: left;
      padding: 8px 10px;
      border: 1px solid #ea580c;
    }
    thead th:last-child, td.num {
      text-align: right;
    }
    tbody td {
      padding: 8px 10px;
      border-bottom: 1px solid #f3f4f6;
      color: #1f2937;
    }
    tbody tr:nth-child(even) {
      background: #fffaf5;
    }
    tbody tr.subtotal-row td {
      background: #ffedd5;
      font-weight: 700;
      color: #9a3412;
      border-top: 1px solid #fed7aa;
      border-bottom: 1px solid #fed7aa;
    }
    tbody tr.grandtotal-row td {
      background: #ff6b00;
      color: #ffffff;
      font-weight: 800;
      font-size: 13px;
    }
    .empty-row {
      text-align: center;
      padding: 32px 10px;
      color: #6b7280;
      font-style: italic;
    }
    .footer {
      margin-top: 28px;
      padding-top: 10px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #6b7280;
    }
    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: 2px solid #ff6b00; max-width: 100%; min-height: 274mm; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div>
      <div class="header-box">
        <div class="header-left">
          <div class="logo-badge">🍴</div>
          <div>
            <div class="brand-kicker">${escapeHtml(brandTitle)}</div>
            <div class="report-title">${escapeHtml(reportTitle)}</div>
            <div class="report-meta-sub">
              <div>Report Type: ${escapeHtml(reportType)}${dateRangeText ? ` | Period: ${escapeHtml(dateRangeText)}` : ''}</div>
              <div>${escapeHtml(hotelSubtitle)}</div>
            </div>
          </div>
        </div>
        <div class="header-right">
          <div class="gen-label">GENERATED ON</div>
          <div class="gen-time">${escapeHtml(generatedOn)}</div>
          <div class="total-rec">Total Records: ${recordCount}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>${tableHeadersHtml}</tr>
        </thead>
        <tbody>
          ${tableBodyHtml}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>Mejwani Restaurant &amp; Hotel Management System</span>
      <span>Page 1 of 1</span>
    </div>
  </div>
  <script>
    window.onload = function () {
      setTimeout(function () {
        window.print();
      }, 250);
    };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};

export default function AdminOverview() {
  const { isDarkMode } = useTheme();
  const [lang, setLang] = useState(() => localStorage.getItem('mejwani_dashboard_lang') || 'en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const adminUser = JSON.parse(localStorage.getItem('mejwani_admin_user') || '{}');
  const hotelName = adminUser.hotel_name || 'Mejwani Hotel';

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'mr' : 'en';
    setLang(next);
    localStorage.setItem('mejwani_dashboard_lang', next);
  };

  const [timeframe, setTimeframe] = useState('today');
  const [loading, setLoading] = useState(true);
  
  // Data states
  const [analytics, setAnalytics] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [peakHours, setPeakHours] = useState([]);
  const [kitchenQueue, setKitchenQueue] = useState([]);
  const [activeTables, setActiveTables] = useState({ occupied: 0, total: 20 });
  const [activeStaff, setActiveStaff] = useState(0);

  // Item Sales Report states
  const [reportStartDate, setReportStartDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [reportEndDate, setReportEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});

  // Reports Modal states
  const [activeReport, setActiveReport] = useState(null);
  const [activeReportTitle, setActiveReportTitle] = useState('');
  const [reportsFromDate, setReportsFromDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [reportsToDate, setReportsToDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [reportsData, setReportsData] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleCategory = (catName) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catName]: !prev[catName]
    }));
  };

  const fetchItemSalesReport = async () => {
    try {
      setReportLoading(true);
      setReportError(null);
      const hotelId =
        adminUser.hotel_id ||
        adminUser.hotelId ||
        localStorage.getItem('mejwani_hotel_id') ||
        '1';
      const response = await axios.get(
        `${API_BASE}/dashboard/item-sales-report?startDate=${reportStartDate}&endDate=${reportEndDate}&hotelId=${hotelId}`
      );
      if (response.data.success) {
        const data = response.data?.data;
        const categories = Array.isArray(data?.categories) ? data.categories : [];

        setReportData({ ...data, categories });

        const initialExpanded = {};
        categories.forEach((cat) => {
          initialExpanded[cat.categoryName] = true;
        });

        setExpandedCategories(initialExpanded);
      } else {
        setReportError(response.data.message || 'Failed to fetch report');
      }
    } catch (err) {
      console.error('Error fetching item sales report:', err);
      setReportError(err.response?.data?.message || 'Error fetching report');
    } finally {
      setReportLoading(false);
    }
  };

  // Bottom Item Sales Report -> Export PDF (Option A Clean Sheet)
  const downloadItemSalesPdf = () => {
    if (!reportData || !Array.isArray(reportData.categories)) return;

    const headers = ['Category', 'Item Name', 'Quantity Sold', 'Subtotal (Rs.)'];
    const rows = [];
    let itemCounter = 0;

    reportData.categories.forEach((cat) => {
      (cat.items || []).forEach((item) => {
        itemCounter += 1;
        rows.push([
          cat.categoryName,
          item.itemName,
          item.quantity,
          `Rs. ${Number(item.subtotal || 0).toFixed(2)}`,
        ]);
      });
      rows.push({
        highlight: 'subtotal-row',
        cells: [
          `${cat.categoryName} Subtotal`,
          '',
          '',
          `Rs. ${Number(cat.categorySubtotal || 0).toFixed(2)}`,
        ],
      });
    });

    rows.push({
      highlight: 'grandtotal-row',
      cells: [
        'GRAND TOTAL REVENUE',
        '',
        '',
        `Rs. ${Number(reportData.grandTotal || 0).toFixed(2)}`,
      ],
    });

    printBrandedPdf({
      brandTitle: 'Mejwani Command Center',
      reportTitle: 'Category-wise Item Sales Report',
      reportType: 'Item & Category Sales Summary',
      hotelSubtitle: `${hotelName} — Kitchen & Menu Performance`,
      dateRangeText: `${formatDateDDMMYYYY(reportStartDate)} to ${formatDateDDMMYYYY(reportEndDate)}`,
      totalRecordsCount: itemCounter,
      headers,
      rows,
    });
  };

  const fetchReport = async (reportType, fromDate, toDate) => {
    setReportsLoading(true);
    setReportsError(null);
    try {
      const hotelId =
        adminUser.hotel_id ||
        adminUser.hotelId ||
        localStorage.getItem('mejwani_hotel_id') ||
        '1';
      
      let endpoint = '';
      if (reportType === 'item-wise') {
        endpoint = `${API_BASE}/dashboard/item-sales-report?startDate=${fromDate}&endDate=${toDate}&hotelId=${hotelId}`;
      } else {
        endpoint = `${API_BASE}/dashboard/reports/${reportType}?startDate=${fromDate}&endDate=${toDate}&hotelId=${hotelId}`;
      }
      
      const res = await axios.get(endpoint);
      if (res.data?.success) {
        setReportsData(res.data.data);
      } else {
        setReportsError(res.data?.message || 'Failed to fetch report');
      }
    } catch (err) {
      console.error(err);
      setReportsError(err.response?.data?.message || 'Error fetching report');
    } finally {
      setReportsLoading(false);
    }
  };

  // All 7 Modal Reports -> Download PDF (Option A Clean Sheet)
  const downloadReportPdf = (reportType, data, title) => {
    if (!data) return;

    let headers = [];
    let rows = [];
    let reportSubType = 'Operational & Financial Audit';
    let customRecordCount = null;

    if (reportType === 'daily-sales') {
      reportSubType = 'Daily Revenue & Tax Breakdown';
      headers = ['Date', 'Total Orders', 'Subtotal (Rs.)', 'CGST (Rs.)', 'SGST (Rs.)', 'Grand Total (Rs.)'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        formatDateDDMMYYYY(r.date),
        r.total_orders,
        Number(r.subtotal || 0).toFixed(2),
        Number(r.cgst || 0).toFixed(2),
        Number(r.sgst || 0).toFixed(2),
        Number(r.grand_total || 0).toFixed(2),
      ]);
    } else if (reportType === 'day-end') {
      reportSubType = 'End-of-Day Reconciliation Summary';
      headers = ['Date', 'Settled', 'Cancelled', 'Subtotal', 'CGST+SGST', 'Dining (Rs.)', 'Parcel (Rs.)', 'Grand Total'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        formatDateDDMMYYYY(r.date),
        r.completed_orders,
        r.cancelled_orders,
        Number(r.subtotal || 0).toFixed(2),
        (Number(r.cgst || 0) + Number(r.sgst || 0)).toFixed(2),
        Number(r.dining_total || 0).toFixed(2),
        Number(r.parcel_total || 0).toFixed(2),
        Number(r.grand_total || 0).toFixed(2),
      ]);
    } else if (reportType === 'payment-summary') {
      reportSubType = 'Payment Mode Collection Summary';
      headers = ['Payment Mode', 'Settled By', 'Table Name', 'Time', 'Amount (Rs.)'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        String(r.payment_mode || r.paymentMode || 'CASH').toUpperCase(),
        r.settled_by || r.settledBy || r.captain_name || 'Admin',
        r.table_name || r.tableName || 'Parcel',
        r.time || r.settled_time || '-',
        Number(r.grand_total ?? r.amount ?? 0).toFixed(2),
      ]);
    } else if (reportType === 'category-wise') {
      reportSubType = 'Category Revenue Breakdown';
      headers = ['Category Name', 'Quantity Sold', 'Subtotal (Rs.)'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        r.category_name,
        `${r.quantity_sold} qty`,
        Number(r.subtotal || 0).toFixed(2),
      ]);
    } else if (reportType === 'captain-performance') {
      reportSubType = 'Captain Service & Billing Efficiency';
      headers = ['Captain Name', 'Tables Served', 'Completed Sales (Rs.)', 'Avg Bill Value', 'Avg Settlement (Mins)'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        r.captain_name,
        r.total_tables_served,
        Number(r.completed_sales || 0).toFixed(2),
        Number(r.average_bill_value || 0).toFixed(2),
        `${parseFloat(r.avg_settlement_time_mins || 0).toFixed(1)} mins`,
      ]);
    } else if (reportType === 'customer-visits') {
      reportSubType = 'Customer Footfall & Session Duration';
      headers = ['Date', 'Total Visit Sessions', 'Avg Session Duration (Mins)'];
      rows = (Array.isArray(data) ? data : []).map((r) => [
        formatDateDDMMYYYY(r.date),
        `${r.total_sessions} visits`,
        `${parseFloat(r.avg_session_duration_mins || 0).toFixed(1)} mins`,
      ]);
    } else if (reportType === 'item-wise') {
      reportSubType = 'Item-wise Sales Breakdown';
      headers = ['Category', 'Item Name', 'Quantity Sold', 'Subtotal (Rs.)'];
      let itemCount = 0;

      (data.categories || []).forEach((cat) => {
        (cat.items || []).forEach((item) => {
          itemCount += 1;
          rows.push([
            cat.categoryName,
            item.itemName,
            item.quantity,
            Number(item.subtotal || 0).toFixed(2),
          ]);
        });
        rows.push({
          highlight: 'subtotal-row',
          cells: [
            `${cat.categoryName} Subtotal`,
            '',
            '',
            Number(cat.categorySubtotal || 0).toFixed(2),
          ],
        });
      });

      if (data.grandTotal !== undefined) {
        rows.push({
          highlight: 'grandtotal-row',
          cells: ['GRAND TOTAL', '', '', Number(data.grandTotal || 0).toFixed(2)],
        });
      }
      customRecordCount = itemCount;
    }

    printBrandedPdf({
      brandTitle: 'Mejwani Command Center',
      reportTitle: title || 'Analytics Report',
      reportType: reportSubType,
      hotelSubtitle: `${hotelName} — Official Management Report`,
      dateRangeText: `${formatDateDDMMYYYY(reportsFromDate)} to ${formatDateDDMMYYYY(reportsToDate)}`,
      totalRecordsCount: customRecordCount,
      headers,
      rows,
    });
  };

  const chartStroke = isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const tickColor = isDarkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.7)";
  
  const COLORS = {
    primary: '#ff6b00',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    hotel: '#10b981',
    parcel: '#3b82f6'
  };

  const { totalHotelRevenue, totalParcelRevenue } = React.useMemo(() => {
    let hotelSum = 0;
    let parcelSum = 0;
    revenueData.forEach(item => {
      hotelSum += item.hotelRevenue || 0;
      parcelSum += item.parcelRevenue || 0;
    });
    return { totalHotelRevenue: hotelSum, totalParcelRevenue: parcelSum };
  }, [revenueData]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      fetchLiveOperations();
    }, 15000);
    return () => clearInterval(interval);
  }, [timeframe]);

  useEffect(() => {
    fetchItemSalesReport();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const baseUrl = API_BASE;
      
      const [analyticsRes, revenueRes, topItemsRes, peakHoursRes] = await Promise.all([
        axios.get(`${baseUrl}/dashboard/analytics`),
        axios.get(`${baseUrl}/dashboard/revenue?timeframe=${timeframe}`),
        axios.get(`${baseUrl}/dashboard/top-items?timeframe=${timeframe}`),
        axios.get(`${baseUrl}/dashboard/peak-hours?timeframe=${timeframe}`)
      ]);

      const safeArray = (res) => {
        const d = res?.data;
        if (!d) return [];
        if (Array.isArray(d)) return d;
        if (d.data && Array.isArray(d.data)) return d.data;
        return [];
      };
      const safeObj = (res) => {
        const d = res?.data;
        if (!d) return null;
        if (d.data && typeof d.data === 'object') return d.data;
        if (typeof d === 'object') return d;
        return null;
      };

      setAnalytics(safeObj(analyticsRes));
      setRevenueData(safeArray(revenueRes));
      setTopItems(safeArray(topItemsRes));
      setPeakHours(safeArray(peakHoursRes));
      
      fetchLiveOperations();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveOperations = async () => {
    try {
      const baseUrl = API_BASE;
      
      const promises = [
        axios.get(`${baseUrl}/tables`),
        axios.get(`${baseUrl}/staff`),
        axios.get(`${baseUrl}/orders/kitchen-queue`)
      ];

      const results = await Promise.all(promises);
      const allTables = results[0]?.data?.data || [];
      const allStaff = results[1]?.data?.data || [];
      const queueData = results[2]?.data?.data || [];

      setKitchenQueue(queueData);
      
      const occupiedTables = allTables.filter(t => t.status !== 'available').length;
      setActiveTables({ occupied: occupiedTables, total: allTables.length || 20 });
      
      const onlineStaff = allStaff.filter(s => s.status === 'present').length;
      setActiveStaff(onlineStaff);
    } catch (error) {
      console.error('Error fetching live operations:', error);
    }
  };

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString()}`;
  
  const MetricCard = ({ title, value, icon: Icon, trend, color, delay }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card relative overflow-hidden group p-6 border border-white/10 dark:border-white/5 hover:border-primary/50 transition-colors"
    >
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity blur-xl`} style={{ backgroundColor: color }} />
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center`} style={{ backgroundColor: `${color}15`, color: color }}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {trend !== undefined && trend !== null && trend !== 0 && (
        <div className="flex items-center gap-2 mt-4">
          <div className={`flex items-center gap-1 text-sm font-bold px-2 py-1 rounded-full ${trend > 0 ? 'text-emerald-600 bg-emerald-500/10' : 'text-rose-600 bg-rose-500/10'}`}>
            {trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(trend)}%
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{t.vsLastPeriod}</span>
        </div>
      )}
    </motion.div>
  );

  const isModalReportEmpty =
    !reportsData ||
    (Array.isArray(reportsData) && reportsData.length === 0) ||
    (!Array.isArray(reportsData) && (!reportsData.categories || reportsData.categories.length === 0));

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-12 space-y-8">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">
              {t.dashboardTitle}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 font-medium">{t.dashboardSubtitle}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              title="Switch Language / भाषा बदला"
              className="flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary hover:text-primary transition-all cursor-pointer shadow-sm text-sm"
            >
              <Languages className="w-4 h-4 text-primary" />
              <span>{lang === 'en' ? 'मराठी' : 'English'}</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-sm text-sm"
              >
                <FileText className="w-4 h-4 text-orange-500" />
                {t.reportsBtn}
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-50 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
                  {[
                    'daily-sales',
                    'day-end',
                    'payment-summary',
                    'item-wise',
                    'category-wise',
                    'captain-performance',
                    'customer-visits'
                  ].map(id => (
                    <button
                      key={id}
                      onClick={() => {
                        setDropdownOpen(false);
                        setActiveReport(id);
                        setActiveReportTitle(t.reportMenu[id]);
                        fetchReport(id, reportsFromDate, reportsToDate);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-orange-500 transition-all block cursor-pointer"
                    >
                      {t.reportMenu[id]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center bg-white dark:bg-slate-800 rounded-xl p-1 shadow-sm border border-slate-200 dark:border-slate-700 w-fit">
              {['today', 'week', 'month', 'year'].map(tf => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${timeframe === tf ? 'bg-primary text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                  {t.timeframes[tf]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Top Metric Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard 
              title={t.todaySales} 
              value={formatCurrency(analytics.todaySales)} 
              icon={DollarSign} 
              trend={analytics.todayGrowth}
              color={COLORS.primary}
              delay={0.1}
            />
            <MetricCard 
              title={t.weeklySales} 
              value={formatCurrency(analytics.weeklySales)} 
              icon={Activity} 
              trend={analytics.weeklyGrowth}
              color={COLORS.secondary}
              delay={0.2}
            />
            <MetricCard 
              title={t.monthlySales} 
              value={formatCurrency(analytics.monthlySales)} 
              icon={ShoppingBag} 
              color={COLORS.info}
              delay={0.3}
            />
            <MetricCard 
              title={t.yearlySales} 
              value={formatCurrency(analytics.yearlySales)} 
              icon={Zap} 
              trend={analytics.yearlyGrowth}
              color={COLORS.success}
              delay={0.4}
            />
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Main Chart Section */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="xl:col-span-2 glass-card p-6"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  {t.revenueTrend}
                  {loading && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.revenueSubtitle}</p>
              </div>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHotel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.hotel} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.hotel} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorParcel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.parcel} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.parcel} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartStroke} vertical={false} />
                  <XAxis dataKey="name" stroke={tickColor} fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke={tickColor} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} dx={-10} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(148,163,184,0.2)',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                      color: isDarkMode ? '#fff' : '#0f172a'
                    }}
                  />
                  <Area type="monotone" name={t.dineIn} dataKey="hotelRevenue" stroke={COLORS.hotel} strokeWidth={3} fill="url(#colorHotel)" />
                  <Area type="monotone" name={t.parcel} dataKey="parcelRevenue" stroke={COLORS.parcel} strokeWidth={3} fill="url(#colorParcel)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Hotel vs Parcel Split */}
          <div className="flex flex-col gap-6">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-bold mb-6 text-slate-900 dark:text-white">{t.revenueSplit}</h3>
              {analytics && (
                <div className="space-y-6">
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: t.dineIn, value: totalHotelRevenue },
                            { name: t.parcel, value: totalParcelRevenue }
                          ]}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                        >
                          <Cell fill={COLORS.hotel} />
                          <Cell fill={COLORS.parcel} />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span className="text-sm font-medium">{t.dineIn}</span>
                      </div>
                      <span className="font-bold">{formatCurrency(totalHotelRevenue)}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(totalHotelRevenue / (totalHotelRevenue + totalParcelRevenue || 1)) * 100}%` }} />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-sm font-medium">{t.parcel}</span>
                      </div>
                      <span className="font-bold">{formatCurrency(totalParcelRevenue)}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(totalParcelRevenue / (totalHotelRevenue + totalParcelRevenue || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Smart AI Insights */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1 glass-card p-6 border-t-4 border-t-secondary"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.smartInsights}</h3>
              </div>
              <button
                onClick={toggleLanguage}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'मराठी' : 'EN'}
              </button>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence>
                {(analytics?.insights ?? []).map((insight, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700"
                  >
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {translateInsight(insight, lang)}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Top Selling Items Table */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 glass-card p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary" />
                {t.topSellingItems}
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                    <th className="pb-3 font-semibold text-sm">{t.itemName}</th>
                    <th className="pb-3 font-semibold text-sm text-center">{t.orders}</th>
                    <th className="pb-3 font-semibold text-sm text-right">{t.revenue}</th>
                    <th className="pb-3 font-semibold text-sm text-center">{t.popularity}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {topItems.map((item, idx) => (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-4 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="py-4 text-center font-medium">{item.orders}</td>
                      <td className="py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(item.revenue)}</td>
                      <td className="py-4">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-primary h-full rounded-full" style={{ width: `${item.popularity}%` }} />
                          </div>
                          <span className="text-xs font-bold text-slate-500">{item.popularity}%</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                  {topItems.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-slate-500">{t.noDataTimeframe}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Live Operations Panel & Peak Hours Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 glass-card p-6"
          >
            <h3 className="text-lg font-bold mb-6 text-slate-900 dark:text-white">{t.peakHours}</h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHours}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartStroke} vertical={false} />
                  <XAxis dataKey="name" stroke={tickColor} fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <Tooltip 
                    cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                      borderRadius: '8px',
                      border: 'none',
                      color: isDarkMode ? '#fff' : '#000'
                    }}
                  />
                  <Bar name={t.orders} dataKey="orders" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold animate-pulse">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                {t.live}
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-6">{t.operationsPulse}</h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white/10 rounded-xl border border-white/5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Table className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/60 uppercase tracking-wider font-semibold">{t.activeTables}</p>
                    <p className="text-xl font-bold">{activeTables.occupied} / {activeTables.total}</p>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-emerald-500 flex items-center justify-center">
                  <span className="font-bold text-sm">{Math.round((activeTables.occupied / activeTables.total) * 100)}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-white/10 rounded-xl border border-white/5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Utensils className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-xs text-white/60 uppercase tracking-wider font-semibold">{t.kitchenQueue}</p>
                    <p className="text-xl font-bold">{kitchenQueue.length} <span className="text-sm font-normal text-white/60">{t.pending}</span></p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/10 rounded-xl border border-white/5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-white/60 uppercase tracking-wider font-semibold">{t.staffOnline}</p>
                    <p className="text-xl font-bold">{activeStaff}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Item Sales Report Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-6 border border-white/10 dark:border-white/5 shadow-xl space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                {t.itemSalesReport}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.itemSalesSubtitle}</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <input 
                  type="date" 
                  value={reportStartDate}
                  onChange={(e) => setReportStartDate(e.target.value)}
                  className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-0 cursor-pointer"
                />
                <span className="text-slate-400 font-medium">{t.to}</span>
                <input 
                  type="date" 
                  value={reportEndDate}
                  onChange={(e) => setReportEndDate(e.target.value)}
                  className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-0 cursor-pointer"
                />
              </div>

              <button
                onClick={fetchItemSalesReport}
                disabled={reportLoading}
                className="px-4 py-2 bg-primary hover:bg-primary/95 text-white font-bold text-sm rounded-lg shadow transition-colors disabled:opacity-50 cursor-pointer"
              >
                {reportLoading ? t.loading : t.generateReport}
              </button>

              {reportData && reportData.categories && reportData.categories.length > 0 && (
                <button
                  onClick={downloadItemSalesPdf}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-lg shadow transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {t.exportPdf}
                </button>
              )}
            </div>
          </div>

          {reportError && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-sm font-semibold">
              ⚠️ {reportError}
            </div>
          )}

          {reportLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-500">Aggregating database records...</p>
            </div>
          ) : reportData ? (
            <div className="space-y-4">
              {(reportData.categories || []).length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400 font-medium">
                  No sales recorded between {reportStartDate} and {reportEndDate}.
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {(reportData.categories || []).map((cat, idx) => {
                      const isExpanded = !!expandedCategories[cat.categoryName];
                      return (
                        <div 
                          key={idx}
                          className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/20"
                        >
                          <div 
                            onClick={() => toggleCategory(cat.categoryName)}
                            className="flex items-center justify-between p-4 bg-slate-100/50 dark:bg-slate-800/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors select-none"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-800 dark:text-slate-200 tracking-wide text-sm md:text-base">
                                {cat.categoryName}
                              </span>
                              <span className="text-xs bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full font-bold text-slate-600 dark:text-slate-400">
                                {cat.items.length} {t.itemsCount}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {t.subtotal}: {formatCurrency(cat.categorySubtotal)}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-500" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-500" />
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 overflow-x-auto divide-y divide-slate-100 dark:divide-slate-800">
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider">
                                    <th className="pb-2">{t.dishName}</th>
                                    <th className="pb-2 text-center w-24">{t.quantity}</th>
                                    <th className="pb-2 text-right w-36">{t.totalPrice}</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(cat.items || []).map((item, itemIdx) => (
                                    <tr key={itemIdx} className="hover:bg-slate-100/10 dark:hover:bg-slate-800/10">
                                      <td className="py-2.5 font-semibold text-slate-800 dark:text-slate-200 text-sm">{item.itemName}</td>
                                      <td className="py-2.5 text-center font-bold text-slate-700 dark:text-slate-300 text-sm">{item.quantity}</td>
                                      <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400 text-sm">{formatCurrency(item.subtotal)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Grand Total Bar */}
                  <div className="flex items-center justify-between p-5 bg-gradient-to-r from-primary/10 to-orange-500/10 border border-primary/20 rounded-2xl">
                    <div>
                      <span className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">{t.grandTotalRevenue}</span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.aggregatedCategories}</p>
                    </div>
                    <span className="text-2xl font-black text-primary">
                      {formatCurrency(reportData.grandTotal)}
                    </span>
                  </div>
                </>
              )}
            </div>
          ) : null}

        {/* Interactive Reports Modal */}
        {activeReport && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-4xl rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-250 flex flex-col max-h-[85vh]">
              
              {/* Modal Header */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">
                    {activeReportTitle}
                  </h3>
                  <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider mt-0.5">
                    {t.filterExportMetrics}
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setActiveReport(null);
                    setReportsData([]);
                  }}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Date Filters Row */}
              <div className="flex flex-col sm:flex-row items-end gap-4 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="flex-1 flex flex-col gap-1 w-full">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{t.fromDate}</label>
                  <input
                    type="date"
                    value={reportsFromDate}
                    onChange={e => setReportsFromDate(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none text-sm text-slate-700 dark:text-slate-200 font-bold w-full"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1 w-full">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{t.toDate}</label>
                  <input
                    type="date"
                    value={reportsToDate}
                    onChange={e => setReportsToDate(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none text-sm text-slate-700 dark:text-slate-200 font-bold w-full"
                  />
                </div>
                <button
                  onClick={() => fetchReport(activeReport, reportsFromDate, reportsToDate)}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-orange-500/10 cursor-pointer w-full sm:w-auto"
                >
                  {t.runReport}
                </button>
              </div>

              {/* Report Content Panel */}
              <div className="flex-1 overflow-y-auto py-4 min-h-[300px]">
                {reportsLoading ? (
                  <div className="h-full flex flex-col items-center justify-center gap-3 py-16">
                    <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Generating report...</span>
                  </div>
                ) : reportsError ? (
                  <div className="h-full flex flex-col items-center justify-center gap-2 text-rose-500 py-16">
                    <AlertCircle className="w-8 h-8" />
                    <span className="text-xs font-bold uppercase tracking-wider">{reportsError}</span>
                  </div>
                ) : isModalReportEmpty ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16">
                    <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" />
                    <span className="text-xs font-bold uppercase tracking-wider">No records found for the selected range.</span>
                  </div>
                ) : (
                  <div>
                    {/* 1. Daily Sales Report Table */}
                    {activeReport === 'daily-sales' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Total Orders</th>
                            <th className="px-4 py-3">Subtotal</th>
                            <th className="px-4 py-3">CGST</th>
                            <th className="px-4 py-3">SGST</th>
                            <th className="px-4 py-3 text-right">Grand Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{formatDateDDMMYYYY(row.date)}</td>
                              <td className="px-4 py-3">{row.total_orders ?? 0}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.subtotal || 0).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.cgst || 0).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.sgst || 0).toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-black text-orange-500">₹{parseFloat(row.grand_total || 0).toFixed(0)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 2. Day-End Summary Table */}
                    {activeReport === 'day-end' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Settled</th>
                            <th className="px-4 py-3">Cancelled</th>
                            <th className="px-4 py-3">Subtotal</th>
                            <th className="px-4 py-3">CGST+SGST</th>
                            <th className="px-4 py-3">Dining Total</th>
                            <th className="px-4 py-3">Parcel Total</th>
                            <th className="px-4 py-3 text-right">Day Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{formatDateDDMMYYYY(row.date)}</td>
                              <td className="px-4 py-3 text-emerald-500 font-bold">{row.completed_orders ?? 0}</td>
                              <td className="px-4 py-3 text-rose-500 font-bold">{row.cancelled_orders ?? 0}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.subtotal || 0).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{(parseFloat(row.cgst || 0) + parseFloat(row.sgst || 0)).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.dining_total || 0).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.parcel_total || 0).toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-black text-orange-500">₹{parseFloat(row.grand_total || 0).toFixed(0)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 3. Payment Summary Table */}
                    {activeReport === 'payment-summary' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Payment Mode</th>
                            <th className="px-4 py-3">Settled By</th>
                            <th className="px-4 py-3">Table Name</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white uppercase">
                                {row.payment_mode || row.paymentMode || 'CASH'}
                              </td>
                              <td className="px-4 py-3">
                                {row.settled_by || row.settledBy || row.captain_name || 'Admin'}
                              </td>
                              <td className="px-4 py-3 font-semibold">
                                {row.table_name || row.tableName || 'Parcel'}
                              </td>
                              <td className="px-4 py-3 font-mono">
                                {row.time || row.settled_time || '-'}
                              </td>
                              <td className="px-4 py-3 text-right font-black text-orange-500">
                                ₹{parseFloat(row.grand_total ?? row.amount ?? 0).toFixed(0)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 4. Category-wise Sales Table */}
                    {activeReport === 'category-wise' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Category Name</th>
                            <th className="px-4 py-3">Quantity Sold</th>
                            <th className="px-4 py-3 text-right">Subtotal Revenue</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white uppercase">{row.category_name}</td>
                              <td className="px-4 py-3">{row.quantity_sold} qty</td>
                              <td className="px-4 py-3 text-right font-black text-orange-500">₹{parseFloat(row.subtotal).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 5. Captain Performance Table */}
                    {activeReport === 'captain-performance' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Captain Name</th>
                            <th className="px-4 py-3">Tables Served</th>
                            <th className="px-4 py-3">Completed Sales</th>
                            <th className="px-4 py-3">Average Bill Value</th>
                            <th className="px-4 py-3 text-right">Avg Settlement Turnaround</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{row.captain_name}</td>
                              <td className="px-4 py-3">{row.total_tables_served} sessions</td>
                              <td className="px-4 py-3 text-emerald-600 font-bold">₹{parseFloat(row.completed_sales).toFixed(2)}</td>
                              <td className="px-4 py-3">₹{parseFloat(row.average_bill_value).toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-semibold text-slate-500">{parseFloat(row.avg_settlement_time_mins).toFixed(1)} mins</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 6. Customer Visit Report Table */}
                    {activeReport === 'customer-visits' && (
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700">
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Total Visit Sessions</th>
                            <th className="px-4 py-3 text-right">Avg Session Duration</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
                          {reportsData.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{formatDateDDMMYYYY(row.date)}</td>
                              <td className="px-4 py-3">{row.total_sessions} visits</td>
                              <td className="px-4 py-3 text-right font-semibold text-slate-500">{parseFloat(row.avg_session_duration_mins).toFixed(1)} mins</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    {/* 7. Item-wise Sales Table */}
                    {activeReport === 'item-wise' && reportsData.categories && (
                      <div className="space-y-4">
                        {reportsData.categories.map((cat, catIdx) => (
                          <div key={catIdx} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase mb-2">
                              {cat.categoryName} (Total: ₹{cat.categorySubtotal})
                            </h4>
                            <table className="w-full text-left border-collapse text-xs">
                              <tbody>
                                {(cat.items || []).map((item, itemIdx) => (
                                  <tr key={itemIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                    <td className="py-2 text-slate-700 dark:text-slate-300">{item.itemName}</td>
                                    <td className="py-2 text-center text-slate-400">{item.quantity} portions</td>
                                    <td className="py-2 text-right font-bold text-emerald-600">₹{item.subtotal}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0">
                <button
                  disabled={reportsLoading || reportsError || isModalReportEmpty}
                  onClick={() => downloadReportPdf(activeReport, reportsData, activeReportTitle)}
                  className="flex items-center justify-center gap-1.5 px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-orange-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" />
                  {t.downloadPdf}
                </button>
                <button
                  onClick={() => {
                    setActiveReport(null);
                    setReportsData([]);
                  }}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                >
                  {t.close}
                </button>
              </div>

            </div>
          </div>
        )}

        </motion.div>
      </div>
    </AdminLayout>
  );
}