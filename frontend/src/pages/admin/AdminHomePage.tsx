import { useState, useEffect } from 'react';

function AnimatedCounter({ target, duration = 1200 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  return <span>{count.toLocaleString()}</span>;
}

const categoryColors: Record<string, string> = {
  'cat-food': 'bg-orange-100 text-orange-700 border-orange-200',
  'cat-event': 'bg-purple-100 text-purple-700 border-purple-200',
  'cat-service': 'bg-blue-100 text-blue-700 border-blue-200',
  'cat-study': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'cat-lostFound': 'bg-rose-100 text-rose-700 border-rose-200',
  'cat-club': 'bg-amber-100 text-amber-700 border-amber-200',
};

const categoryLabels: Record<string, string> = {
  'cat-food': '美食',
  'cat-event': '活动',
  'cat-service': '服务',
  'cat-study': '学习',
  'cat-lostFound': '失物',
  'cat-club': '社团',
};

export default function AdminHomePage() {
  const [chartHover, setChartHover] = useState<number | null>(null);

  const quickStats = [
    { label: '今日发帖', value: 47, icon: '📝', color: 'from-[#2F7D5A] to-[#4CAF7D]' },
    { label: '今日审核', value: 31, icon: '✅', color: 'from-emerald-500 to-green-400' },
    { label: '新增用户', value: 12, icon: '🌱', color: 'from-teal-500 to-cyan-400' },
    { label: '待处理举报', value: 5, icon: '🚨', color: 'from-amber-500 to-orange-400' },
  ];

  const postsNeedingReview = [
    { id: 1, title: '食堂三楼新窗口测评', author: '吃货小王', category: 'cat-food', time: '10分钟前', priority: 'normal' },
    { id: 2, title: '周末校园音乐节志愿者招募', author: '音乐社社长', category: 'cat-event', time: '25分钟前', priority: 'high' },
    { id: 3, title: '图书馆自习室预约攻略', author: '学霸小李', category: 'cat-study', time: '1小时前', priority: 'normal' },
    { id: 4, title: '丢失一张蓝色校园卡', author: '着急的张同学', category: 'cat-lostFound', time: '2小时前', priority: 'urgent' },
    { id: 5, title: '二手教材转让群', author: '毕业学长', category: 'cat-service', time: '3小时前', priority: 'normal' },
  ];

  const weeklyData = [
    { day: '周一', posts: 32, reviews: 28 },
    { day: '周二', posts: 41, reviews: 38 },
    { day: '周三', posts: 28, reviews: 25 },
    { day: '周四', posts: 55, reviews: 48 },
    { day: '周五', posts: 47, reviews: 42 },
    { day: '周六', posts: 35, reviews: 30 },
    { day: '周日', posts: 22, reviews: 20 },
  ];

  const systemStatus = [
    { name: 'API 服务', status: 'healthy', uptime: '99.9%' },
    { name: '数据库', status: 'healthy', uptime: '99.8%' },
    { name: '文件存储', status: 'healthy', uptime: '100%' },
    { name: '消息推送', status: 'warning', uptime: '97.2%' },
  ];

  const categoryDistribution = [
    { name: '美食', cat: 'cat-food', count: 312, percent: 24 },
    { name: '活动', cat: 'cat-event', count: 256, percent: 20 },
    { name: '学习', cat: 'cat-study', count: 198, percent: 15 },
    { name: '社团', cat: 'cat-club', count: 187, percent: 15 },
    { name: '服务', cat: 'cat-service', count: 168, percent: 13 },
    { name: '失物', cat: 'cat-lostFound', count: 163, percent: 13 },
  ];

  const maxPosts = Math.max(...weeklyData.map((d) => d.posts));

  return (
    <div className="space-y-6">
      {/* Quick Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        {quickStats.map((stat, idx) => (
          <div
            key={stat.label}
            className="relative overflow-hidden rounded-2xl p-5 text-white shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-90`} />
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-6 translate-x-6" />
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <p className="text-white/80 text-sm">{stat.label}</p>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <p className="text-3xl font-bold mt-2">
                <AnimatedCounter target={stat.value} />
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-5">
        {/* Weekly Trend Chart */}
        <div className="col-span-2 bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[#17211C] font-semibold text-base">本周趋势</h3>
              <p className="text-[#66736C] text-xs mt-1">帖子发布与审核数量</p>
            </div>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#2F7D5A]" />
                <span className="text-[#66736C]">发帖</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#E8F3ED] border border-[#2F7D5A]" />
                <span className="text-[#66736C]">审核</span>
              </div>
            </div>
          </div>
          <div className="flex items-end gap-3 h-44">
            {weeklyData.map((d, idx) => (
              <div
                key={d.day}
                className="flex-1 flex flex-col items-center gap-2"
                onMouseEnter={() => setChartHover(idx)}
                onMouseLeave={() => setChartHover(null)}
              >
                <div className="w-full flex gap-1 items-end h-36">
                  <div
                    className="flex-1 bg-[#2F7D5A] rounded-t-lg transition-all duration-500 ease-out"
                    style={{
                      height: `${(d.posts / maxPosts) * 100}%`,
                      opacity: chartHover === idx ? 1 : 0.85,
                    }}
                  />
                  <div
                    className="flex-1 bg-[#E8F3ED] border border-[#2F7D5A]/30 rounded-t-lg transition-all duration-500 ease-out"
                    style={{
                      height: `${(d.reviews / maxPosts) * 100}%`,
                      opacity: chartHover === idx ? 1 : 0.7,
                    }}
                  />
                </div>
                <span className={`text-xs transition-colors ${chartHover === idx ? 'text-[#2F7D5A] font-medium' : 'text-[#66736C]'}`}>
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-6">
          <h3 className="text-[#17211C] font-semibold text-base">分类分布</h3>
          <p className="text-[#66736C] text-xs mt-1 mb-5">各分类帖子占比</p>
          <div className="space-y-3.5">
            {categoryDistribution.map((cat) => (
              <div key={cat.cat}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[cat.cat]}`}>
                    {cat.name}
                  </span>
                  <span className="text-[#66736C] text-xs">{cat.count}</span>
                </div>
                <div className="h-2 bg-[#F7F8F5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2F7D5A] rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-3 gap-5">
        {/* Posts Needing Review */}
        <div className="col-span-2 bg-white rounded-2xl border border-[#E8F3ED] shadow-sm">
          <div className="p-5 border-b border-[#E8F3ED] flex items-center justify-between">
            <div>
              <h3 className="text-[#17211C] font-semibold text-base">待审核帖子</h3>
              <p className="text-[#66736C] text-xs mt-1">需要管理员审核的内容</p>
            </div>
            <span className="bg-amber-100 text-amber-700 text-xs font-medium px-3 py-1 rounded-full">
              {postsNeedingReview.length} 条待审
            </span>
          </div>
          <div className="divide-y divide-[#E8F3ED]">
            {postsNeedingReview.map((post) => (
              <div
                key={post.id}
                className="px-5 py-4 flex items-center gap-4 hover:bg-[#F7F8F5] transition-colors duration-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[post.category]}`}>
                      {categoryLabels[post.category]}
                    </span>
                    {post.priority === 'urgent' && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 border border-red-200">
                        紧急
                      </span>
                    )}
                    {post.priority === 'high' && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 border border-amber-200">
                        优先
                      </span>
                    )}
                  </div>
                  <p className="text-[#17211C] text-sm font-medium truncate">{post.title}</p>
                  <p className="text-[#66736C] text-xs mt-0.5">
                    {post.author} · {post.time}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button className="px-3 py-1.5 rounded-lg bg-[#2F7D5A] text-white text-xs font-medium hover:bg-[#256b4c] transition-colors duration-200">
                    通过
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-white text-[#66736C] text-xs font-medium border border-[#E8F3ED] hover:border-red-300 hover:text-red-500 transition-colors duration-200">
                    拒绝
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-6">
          <h3 className="text-[#17211C] font-semibold text-base">系统状态</h3>
          <p className="text-[#66736C] text-xs mt-1 mb-5">服务运行状况</p>
          <div className="space-y-4">
            {systemStatus.map((service) => (
              <div key={service.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      service.status === 'healthy'
                        ? 'bg-[#2F7D5A] animate-pulse'
                        : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                  <span className="text-[#17211C] text-sm">{service.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#66736C] text-xs">{service.uptime}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      service.status === 'healthy'
                        ? 'bg-[#E8F3ED] text-[#2F7D5A]'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {service.status === 'healthy' ? '正常' : '注意'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Uptime Summary */}
          <div className="mt-6 p-4 rounded-xl bg-[#F7F8F5]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#66736C] text-xs">整体可用性</span>
              <span className="text-[#2F7D5A] text-sm font-bold">99.7%</span>
            </div>
            <div className="h-2 bg-white rounded-full overflow-hidden">
              <div className="h-full bg-[#2F7D5A] rounded-full" style={{ width: '99.7%' }} />
            </div>
          </div>

          {/* Last Check */}
          <p className="text-[#66736C] text-xs mt-4 text-center">
            上次检查：2分钟前
          </p>
        </div>
      </div>
    </div>
  );
}
