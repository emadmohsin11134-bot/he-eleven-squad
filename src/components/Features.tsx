"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Calendar,
  CheckSquare,
  Clock,
  BarChart3,
  Users,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Calendar,
    title: "Smart Study Planner",
    description:
      "Plan your study sessions with intelligent scheduling that adapts to your goals.",
  },
  {
    icon: CheckSquare,
    title: "Backlog Tracker",
    description:
      "Stay on top of your pending tasks and prioritize what matters most.",
  },
  {
    icon: Clock,
    title: "Pomodoro Timer",
    description:
      "Boost your focus with the proven Pomodoro technique for maximum productivity.",
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description:
      "Visualize your growth with beautiful charts and detailed insights.",
  },
  {
    icon: Users,
    title: "Student Community",
    description:
      "Connect, collaborate, and grow with a vibrant community of learners.",
  },
  {
    icon: Sparkles,
    title: "AI Study Assistant",
    description:
      "Coming soon: AI-powered recommendations and personalized study plans.",
    comingSoon: true,
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Powerful features designed to make your study journey smoother and more effective.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
            >
              <Card className="h-full bg-white/5 border-white/10 hover:border-white/20 transition-all duration-300 group">
                <CardHeader>
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                      feature.comingSoon
                        ? "bg-gradient-to-br from-gray-600 to-gray-700"
                        : "bg-gradient-to-br from-blue-600 to-purple-600"
                    }`}
                  >
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="flex items-center gap-2">
                    {feature.title}
                    {feature.comingSoon && (
                      <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                        Coming Soon
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-400">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
