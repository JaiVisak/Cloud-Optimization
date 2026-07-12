import { Link } from 'react-router-dom';
import { HiCloud, HiLightningBolt, HiShieldCheck, HiArrowRight, HiTrendingUp, HiSparkles } from 'react-icons/hi';

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-8 py-20">
      
      {/* Hero Section */}
      <div className="text-center relative">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1.5 text-xs text-cyan-400 font-semibold backdrop-blur-md">
          <HiSparkles /> Introducing AI-Powered Resizing Recommendations
        </div>
        
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-400">
          Optimize Cloud Assets,<br />Reduce Expenditures Automatically
        </h1>
        
        <p className="mt-6 mx-auto max-w-2xl text-lg text-neutral-500 dark:text-neutral-400 leading-8">
          The AI Cloud Optimization Management System provides real-time infrastructure performance analytics, predicts monthly invoice trends, and offers right-sizing adjustments.
        </p>

        <div className="mt-10 flex items-center justify-center gap-6">
          <Link
            to="/auth/register"
            className="flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/25 hover:shadow-cyan-600/35 transition-all"
          >
            <span>Start Optimizing Now</span>
            <HiArrowRight />
          </Link>
          <Link
            to="/auth/login"
            className="rounded-xl border border-neutral-300 dark:border-neutral-700 px-6 py-3.5 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all"
          >
            Access Console
          </Link>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="mt-32">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-cyan-500">Scale Intelligently</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to command your infrastructure
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
            
            {/* Feature 1 */}
            <div className="flex flex-col border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/20 p-8 rounded-2xl">
              <dt className="flex items-center gap-x-3 text-base font-bold leading-7">
                <HiLightningBolt className="h-6 w-6 text-cyan-500" />
                <span>AI Right-Sizing</span>
              </dt>
              <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-neutral-500 dark:text-neutral-400">
                <p className="flex-auto">
                  Automatically identify idle virtual machines, cold drives, or over-provisioned parameters. Downgrade dynamically and save up to 60%.
                </p>
              </dd>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/20 p-8 rounded-2xl">
              <dt className="flex items-center gap-x-3 text-base font-bold leading-7">
                <HiTrendingUp className="h-6 w-6 text-teal-500" />
                <span>Cost Forecasting</span>
              </dt>
              <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-neutral-500 dark:text-neutral-400">
                <p className="flex-auto">
                  Utilize statistical regression to predict billing trends for the next 30 days based on usage rates.
                </p>
              </dd>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/20 p-8 rounded-2xl">
              <dt className="flex items-center gap-x-3 text-base font-bold leading-7">
                <HiShieldCheck className="h-6 w-6 text-violet-500" />
                <span>Threshold Alerts</span>
              </dt>
              <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-neutral-500 dark:text-neutral-400">
                <p className="flex-auto">
                  Set threshold triggers for CPU utilization, RAM usage, or daily costs. Receive real-time toast alerts or email messages.
                </p>
              </dd>
            </div>

          </dl>
        </div>
      </div>

    </div>
  );
}
