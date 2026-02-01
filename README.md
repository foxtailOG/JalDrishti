# Jal Drishti 🌊

A comprehensive water demand forecasting and analytics platform built with React, TypeScript, and modern web technologies. Jal Drishti provides real-time monitoring, predictive analytics, and AI-driven insights for water resource management across multiple Indian states.

## 🚀 Features

- **Real-time Dashboard**: Monitor water consumption patterns and demand forecasts
- **Predictive Analytics**: AI-powered weekly demand prediction using multiple ML models
- **State-wise Analysis**: Comprehensive data coverage for 8 Indian states
- **Interactive Visualizations**: Charts, maps, and data tables for better insights
- **Advanced Filtering**: Filter by area, time range, and prediction models
- **Alert System**: Critical notifications for demand anomalies
- **Responsive Design**: Modern UI with dark/light theme support

## 🏗️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **UI Components**: Radix UI, Tailwind CSS
- **Charts**: Recharts
- **Maps**: Leaflet, React Leaflet
- **Database**: Supabase
- **AI Integration**: OpenAI API
- **State Management**: React Hooks
- **Styling**: Tailwind CSS with custom themes

## 📊 Data Coverage

The platform includes weekly water consumption datasets for:
- Andhra Pradesh
- Assam
- Chhattisgarh
- Goa
- Gujarat
- Karnataka
- Maharashtra
- Rajasthan
    And More!!!!
## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https:/foxtailOG/github.com//Jal_Drishti.git
   cd Jal_Drishti
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory and add your environment variables:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_OPENAI_API_KEY=your_openai_api_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🏛️ Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── ui/           # Reusable UI components
│   │   └── figma/        # Design system components
│   ├── pages/            # Main application pages
│   │   ├── DashboardPage.tsx
│   │   ├── WaterDemandPage.tsx
│   │   ├── ForecastingPage.tsx
│   │   ├── AdvancedAnalyticsPage.tsx
│   │   ├── AlertsPage.tsx
│   │   └── SettingsPage.tsx
│   └── App.tsx           # Main application component
├── lib/
│   ├── supabase.ts       # Database configuration
│   └── utils.ts          # Utility functions
├── styles/               # Global styles and themes
└── Data/                 # CSV datasets for different states
```

## 🎯 Key Components

### Dashboard
- Real-time water demand monitoring
- Predictive analytics overview
- Key performance indicators
- Interactive charts and visualizations

### Water Demand Analysis
- Detailed consumption patterns
- Historical data analysis
- State-wise comparisons
- Usage trend analysis

### Advanced Analytics
- AI-powered weekly predictions
- Machine learning model insights
- Demand forecasting accuracy metrics
- Anomaly detection

### Forecasting Models
- Random Forest (RF)
- LSTM Neural Networks
- Ensemble Methods
- Model performance comparison

## 🔧 Configuration

### Tailwind CSS
The project uses a custom Tailwind configuration with:
- Custom color schemes
- Responsive breakpoints
- Component-specific utilities

### TypeScript
Strict TypeScript configuration for:
- Type safety
- Better development experience
- Enhanced code quality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Team

- **Author**: Harsh
- **Repository**: [Jal_Drishti](https://github.com/Ansh19872005/Jal_Drishti)

## 🐛 Issues

Report bugs and feature requests on the [Issues page](https://github.com/Ansh19872005/Jal_Drishti/issues).

## 🌟 Acknowledgments

- Water consumption data from various Indian state departments
- Open source community for the amazing tools and libraries
- Contributors and maintainers

---

**Jal Drishti** - Empowering water resource management through data-driven insights and predictive analytics.