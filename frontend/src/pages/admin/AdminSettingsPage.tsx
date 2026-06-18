import { useState } from 'react';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  enabled: boolean;
  description: string;
}

interface FeatureToggle {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  group: 'content' | 'interaction' | 'security';
}

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
        enabled ? 'bg-[#2F7D5A]' : 'bg-gray-300'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${
          enabled ? 'translate-x-5.5 left-0.5' : 'left-0.5'
        }`}
      />
    </button>
  );
}

export default function AdminSettingsPage() {
  const [activeSection, setActiveSection] = useState<'general' | 'categories' | 'school' | 'features'>('general');

  const [schoolConfig, setSchoolConfig] = useState({
    name: '此刻大学',
    motto: '博学笃行，与时俱进',
    logo: '',
    semester: '2025-2026 第二学期',
    academicYearStart: '2025-09-01',
    academicYearEnd: '2026-07-15',
    campus: '主校区',
    notificationEmail: 'admin@campus.edu',
  });

  const [categories, setCategories] = useState<Category[]>([
    { id: 'cat-food', name: '美食', icon: '🍜', color: 'bg-orange-100 text-orange-700', enabled: true, description: '校园美食、食堂测评、周边餐饮' },
    { id: 'cat-event', name: '活动', icon: '🎉', color: 'bg-purple-100 text-purple-700', enabled: true, description: '校园活动、讲座、比赛通知' },
    { id: 'cat-service', name: '服务', icon: '🔧', color: 'bg-blue-100 text-blue-700', enabled: true, description: '校园服务、二手交易、互助信息' },
    { id: 'cat-study', name: '学习', icon: '📚', color: 'bg-emerald-100 text-emerald-700', enabled: true, description: '学习资料、课程交流、考研分享' },
    { id: 'cat-lostFound', name: '失物', icon: '🔍', color: 'bg-rose-100 text-rose-700', enabled: true, description: '失物招领、寻物启事' },
    { id: 'cat-club', name: '社团', icon: '🎭', color: 'bg-amber-100 text-amber-700', enabled: true, description: '社团活动、招新、社团风采' },
  ]);

  const [features, setFeatures] = useState<FeatureToggle[]>([
    { id: 'post-review', name: '帖子审核', description: '新发布的帖子需要管理员审核后才能展示', enabled: true, group: 'content' },
    { id: 'auto-filter', name: '自动过滤', description: '自动过滤敏感词汇和违规内容', enabled: true, group: 'content' },
    { id: 'image-upload', name: '图片上传', description: '允许用户在帖子中上传图片', enabled: true, group: 'content' },
    { id: 'comment', name: '评论功能', description: '允许用户在帖子下方发表评论', enabled: true, group: 'interaction' },
    { id: 'like', name: '点赞功能', description: '允许用户对帖子进行点赞', enabled: true, group: 'interaction' },
    { id: 'share', name: '分享功能', description: '允许用户分享帖子到其他平台', enabled: false, group: 'interaction' },
    { id: 'report', name: '举报功能', description: '允许用户举报违规内容', enabled: true, group: 'security' },
    { id: 'rate-limit', name: '频率限制', description: '限制用户发帖和评论的频率', enabled: true, group: 'security' },
    { id: 'ip-block', name: 'IP 封禁', description: '自动封禁恶意 IP 地址', enabled: false, group: 'security' },
  ]);

  const toggleCategory = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const toggleFeature = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const sections = [
    { key: 'general' as const, label: '基本设置', icon: '⚙️' },
    { key: 'categories' as const, label: '分类管理', icon: '📂' },
    { key: 'school' as const, label: '学校配置', icon: '🏫' },
    { key: 'features' as const, label: '功能开关', icon: '🔌' },
  ];

  const featureGroups = [
    { key: 'content' as const, label: '内容管理', icon: '📝' },
    { key: 'interaction' as const, label: '互动功能', icon: '💬' },
    { key: 'security' as const, label: '安全设置', icon: '🔒' },
  ];

  return (
    <div className="space-y-5">
      {/* Section Tabs */}
      <div className="flex gap-2">
        {sections.map((section) => (
          <button
            key={section.key}
            onClick={() => setActiveSection(section.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeSection === section.key
                ? 'bg-[#2F7D5A] text-white shadow-md'
                : 'bg-white text-[#66736C] border border-[#E8F3ED] hover:bg-[#F7F8F5]'
            }`}
          >
            <span>{section.icon}</span>
            {section.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeSection === 'general' && (
        <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm">
          <div className="p-6 border-b border-[#E8F3ED]">
            <h3 className="text-[#17211C] font-semibold text-base">基本设置</h3>
            <p className="text-[#66736C] text-xs mt-1">平台基础配置参数</p>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="text-[#17211C] text-sm font-medium mb-2 block">平台名称</label>
                <input
                  type="text"
                  defaultValue="此刻校园 · Moment Campus"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                />
              </div>
              <div>
                <label className="text-[#17211C] text-sm font-medium mb-2 block">管理员邮箱</label>
                <input
                  type="email"
                  defaultValue="admin@campus.edu"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="text-[#17211C] text-sm font-medium mb-2 block">平台简介</label>
              <textarea
                defaultValue="此刻校园是一个面向大学生的校园信息分享平台，致力于打造温暖、真实、有温度的校园社区。"
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="text-[#17211C] text-sm font-medium mb-2 block">每页显示帖子数</label>
                <select
                  defaultValue="20"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30"
                >
                  <option value="10">10 条</option>
                  <option value="20">20 条</option>
                  <option value="30">30 条</option>
                  <option value="50">50 条</option>
                </select>
              </div>
              <div>
                <label className="text-[#17211C] text-sm font-medium mb-2 block">帖子自动过期天数</label>
                <select
                  defaultValue="30"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-[#F7F8F5] text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30"
                >
                  <option value="7">7 天</option>
                  <option value="14">14 天</option>
                  <option value="30">30 天</option>
                  <option value="90">90 天</option>
                  <option value="never">永不过期</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button className="px-6 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm">
                保存设置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Management */}
      {activeSection === 'categories' && (
        <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm">
          <div className="p-6 border-b border-[#E8F3ED] flex items-center justify-between">
            <div>
              <h3 className="text-[#17211C] font-semibold text-base">分类管理</h3>
              <p className="text-[#66736C] text-xs mt-1">管理帖子分类和标签</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm">
              <span>+</span>
              新增分类
            </button>
          </div>
          <div className="divide-y divide-[#E8F3ED]">
            {categories.map((category) => (
              <div
                key={category.id}
                className="px-6 py-4 flex items-center gap-4 hover:bg-[#F7F8F5] transition-colors duration-200"
              >
                <span className="text-2xl">{category.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${category.color}`}>
                      {category.name}
                    </span>
                    <span className="text-[#66736C] text-xs">{category.id}</span>
                  </div>
                  <p className="text-[#66736C] text-xs">{category.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button className="px-3 py-1.5 rounded-lg bg-[#F7F8F5] text-[#66736C] text-xs font-medium hover:bg-[#E8F3ED] transition-colors duration-200">
                    编辑
                  </button>
                  <Toggle
                    enabled={category.enabled}
                    onToggle={() => toggleCategory(category.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* School Configuration */}
      {activeSection === 'school' && (
        <div className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm">
          <div className="p-6 border-b border-[#E8F3ED]">
            <h3 className="text-[#17211C] font-semibold text-base">学校配置</h3>
            <p className="text-[#66736C] text-xs mt-1">学校基本信息和学期设置</p>
          </div>
          <div className="p-6 space-y-5">
            {/* School Identity */}
            <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E8F3ED]">
              <p className="text-[#17211C] text-sm font-medium mb-4">学校标识</p>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">学校名称</label>
                  <input
                    type="text"
                    value={schoolConfig.name}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">校训</label>
                  <input
                    type="text"
                    value={schoolConfig.motto}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, motto: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="text-[#66736C] text-xs mb-1.5 block">学校 Logo</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white border-2 border-dashed border-[#E8F3ED] flex items-center justify-center text-[#66736C] text-2xl">
                    🏫
                  </div>
                  <button className="px-4 py-2 rounded-xl border border-[#E8F3ED] bg-white text-[#66736C] text-sm hover:bg-[#F7F8F5] transition-colors duration-200">
                    上传 Logo
                  </button>
                </div>
              </div>
            </div>

            {/* Semester Settings */}
            <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E8F3ED]">
              <p className="text-[#17211C] text-sm font-medium mb-4">学期设置</p>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">当前学期</label>
                  <input
                    type="text"
                    value={schoolConfig.semester}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, semester: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">校区</label>
                  <input
                    type="text"
                    value={schoolConfig.campus}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, campus: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">学期开始日期</label>
                  <input
                    type="date"
                    value={schoolConfig.academicYearStart}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, academicYearStart: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-[#66736C] text-xs mb-1.5 block">学期结束日期</label>
                  <input
                    type="date"
                    value={schoolConfig.academicYearEnd}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, academicYearEnd: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="p-5 rounded-xl bg-[#F7F8F5] border border-[#E8F3ED]">
              <p className="text-[#17211C] text-sm font-medium mb-4">通知设置</p>
              <div>
                <label className="text-[#66736C] text-xs mb-1.5 block">系统通知邮箱</label>
                <input
                  type="email"
                  value={schoolConfig.notificationEmail}
                  onChange={(e) => setSchoolConfig({ ...schoolConfig, notificationEmail: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8F3ED] bg-white text-[#17211C] text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30 focus:border-[#2F7D5A] transition-all duration-200"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button className="px-6 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm">
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feature Toggles */}
      {activeSection === 'features' && (
        <div className="space-y-5">
          {featureGroups.map((group) => (
            <div key={group.key} className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm">
              <div className="p-6 border-b border-[#E8F3ED]">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{group.icon}</span>
                  <h3 className="text-[#17211C] font-semibold text-base">{group.label}</h3>
                </div>
              </div>
              <div className="divide-y divide-[#E8F3ED]">
                {features
                  .filter((f) => f.group === group.key)
                  .map((feature) => (
                    <div
                      key={feature.id}
                      className="px-6 py-4 flex items-center gap-4 hover:bg-[#F7F8F5] transition-colors duration-200"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-[#17211C] text-sm font-medium">{feature.name}</p>
                        <p className="text-[#66736C] text-xs mt-0.5">{feature.description}</p>
                      </div>
                      <Toggle
                        enabled={feature.enabled}
                        onToggle={() => toggleFeature(feature.id)}
                      />
                    </div>
                  ))}
              </div>
            </div>
          ))}

          {/* Save Button */}
          <div className="flex justify-end">
            <button className="px-6 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm">
              保存所有设置
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
