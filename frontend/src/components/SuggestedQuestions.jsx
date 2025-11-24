import { Lightbulb, TrendingUp, Users, DollarSign, BarChart3, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const SuggestedQuestions = ({ onSelect }) => {
  const suggestions = [
    {
      icon: BarChart3,
      question: "📊 Show me total sales by region",
      category: "Sales Analytics"
    },
    {
      icon: Users,
      question: "👥 How many active users do we have?",
      category: "User Metrics"
    },
    {
      icon: DollarSign,
      question: "💰 What's the revenue trend for the last 6 months?",
      category: "Revenue Analysis"
    },
    {
      icon: TrendingUp,
      question: "📈 Give me top 10 products by sales",
      category: "Product Performance"
    },
    {
      icon: Users,
      question: "🔍 Analyze customer demographics",
      category: "Customer Insights"
    },
    {
      icon: FileText,
      question: "⏰ Show peak activity hours",
      category: "Activity Analysis"
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <Lightbulb className="w-5 h-5 text-yellow-500" />
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Suggested Questions
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {suggestions.map((suggestion, index) => {
          const Icon = suggestion.icon;
          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSelect(suggestion.question)}
              className="text-left p-4 bg-white dark:bg-dark-800 border dark:border-dark-700 rounded-lg hover:border-primary-500 dark:hover:border-primary-600 hover:shadow-md transition-all group"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg group-hover:bg-primary-200 dark:group-hover:bg-primary-800/40 transition-colors">
                  <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    {suggestion.category}
                  </p>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {suggestion.question}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default SuggestedQuestions;