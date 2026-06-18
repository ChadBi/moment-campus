import React, { useState, useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Navigation,
  Plus,
  Minus,
  Layers,
  X,
  MapPin,
  Clock,
  Heart,
  MessageCircle,
} from 'lucide-react';
import { mapApi } from '../services/map';
import { Skeleton } from '../components/ui/Loading';

/* ─── 分类配置 ─────────────────────────────────────────── */
const CATEGORIES = [
  { id: 1, name: '美食', color: '#E8925B', bg: '#FFF3EB' },
  { id: 2, name: '打印', color: '#5C83B5', bg: '#EDF3FA' },
  { id: 3, name: '校园猫', color: '#5BA8A0', bg: '#EDF8F6' },
  { id: 4, name: '活动', color: '#D4758B', bg: '#FDF0F3' },
  { id: 5, name: '学习', color: '#5C83B5', bg: '#EDF3FA' },
  { id: 6, name: '失物', color: '#9B7DB5', bg: '#F5F0FA' },
  { id: 7, name: '设施', color: '#7BA35C', bg: '#F0F7EC' },
  { id: 8, name: '二手', color: '#C4A24E', bg: '#FBF6E8' },
  { id: 9, name: '求助', color: '#7BA35C', bg: '#F0F7EC' },
  { id: 10, name: '兼职', color: '#C4A24E', bg: '#FBF6E8' },
  { id: 11, name: '社团', color: '#D4758B', bg: '#FDF0F3' },
  { id: 12, name: '其他', color: '#8E9A93', bg: '#F0F2ED' },
] as const;

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const DEFAULT_CENTER: [number, number] = [121.408, 31.2297];
const DEFAULT_ZOOM = 15;

/* ─── 底部面板数据类型 ─────────────────────────────────── */
interface SelectedMarker {
  post_id: number;
  title: string;
  location_name: string;
  category_id: number;
  cover_image?: string;
  latitude: number;
  longitude: number;
}

/* ─── 地图加载骨架屏 ──────────────────────────────────── */
const MapSkeleton: React.FC = () => (
  <div className="absolute inset-0 z-20 bg-bg-body flex flex-col">
    {/* 搜索栏骨架 */}
    <div className="px-4 pt-4 pb-2">
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
    {/* 分类条骨架 */}
    <div className="flex gap-2 px-4 py-2">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-8 w-16 rounded-full flex-shrink-0" />
      ))}
    </div>
    {/* 地图区域骨架 */}
    <div className="flex-1 m-3 rounded-2xl overflow-hidden">
      <Skeleton className="w-full h-full" />
    </div>
  </div>
);

/* ─── 主组件 ───────────────────────────────────────────── */
const MapPage: React.FC = () => {
  const navigate = useNavigate();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<SelectedMarker | null>(null);
  const [bottomSheetHeight, setBottomSheetHeight] = useState<'peek' | 'half' | 'full'>('peek');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [showLayerToggle, setShowLayerToggle] = useState(false);

  /* ── 清除标记 ── */
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
  }, []);

  /* ── 获取标记 ── */
  const fetchMarkers = useCallback(
    async (bounds: maplibregl.LngLatBounds, categoryId?: number) => {
      setLoading(true);
      try {
        const params = {
          north: bounds.getNorth(),
          south: bounds.getSouth(),
          east: bounds.getEast(),
          west: bounds.getWest(),
          ...(categoryId ? { category_id: categoryId } : {}),
        };
        const data = await mapApi.getMapMarkers(params);
        clearMarkers();

        data.forEach((marker) => {
          const cat = CATEGORY_MAP[marker.category_id] || { color: '#8E9A93', name: '其他' };
          const el = document.createElement('div');
          el.className = 'map-marker';
          el.style.cssText = `
            width: 32px; height: 32px; border-radius: 50% 50% 50% 4px;
            background: ${cat.color}; transform: rotate(-45deg);
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 3px 12px ${cat.color}44; cursor: pointer;
            transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease;
            border: 2px solid white;
          `;

          const inner = document.createElement('div');
          inner.style.cssText = `
            width: 10px; height: 10px; border-radius: 50%;
            background: white; transform: rotate(45deg);
          `;
          el.appendChild(inner);

          el.addEventListener('mouseenter', () => {
            el.style.transform = 'rotate(-45deg) scale(1.25)';
            el.style.boxShadow = `0 6px 20px ${cat.color}66`;
          });
          el.addEventListener('mouseleave', () => {
            el.style.transform = 'rotate(-45deg) scale(1)';
            el.style.boxShadow = `0 3px 12px ${cat.color}44`;
          });

          el.addEventListener('click', () => {
            setSelectedMarker({
              post_id: marker.post_id,
              title: marker.title,
              location_name: marker.location_name,
              category_id: marker.category_id,
              cover_image: marker.cover_image,
              latitude: marker.latitude,
              longitude: marker.longitude,
            });
            setBottomSheetHeight('half');
          });

          const markerInstance = new maplibregl.Marker({ element: el })
            .setLngLat([marker.longitude, marker.latitude])
            .addTo(map.current!);

          markersRef.current.push(markerInstance);
        });
      } catch {
        /* 静默 */
      } finally {
        setLoading(false);
      }
    },
    [clearMarkers]
  );

  /* ── 初始化地图 ── */
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const streetStyle = {
      version: 8,
      sources: {
        osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '&copy; OSM' },
      },
      layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19 }],
    };

    const mapInstance = new maplibregl.Map({
      container: mapContainer.current,
      style: streetStyle as any,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      attributionControl: false,
    });

    mapInstance.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    mapInstance.on('load', () => {
      setMapReady(true);
      const bounds = mapInstance.getBounds();
      fetchMarkers(bounds, selectedCategory ?? undefined);
    });

    mapInstance.on('moveend', () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        const bounds = mapInstance.getBounds();
        fetchMarkers(bounds, selectedCategory ?? undefined);
      }, 300);
    });

    map.current = mapInstance;

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      clearMarkers();
      mapInstance.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── 分类变化 ── */
  useEffect(() => {
    if (!map.current || !mapReady) return;
    const bounds = map.current.getBounds();
    fetchMarkers(bounds, selectedCategory ?? undefined);
  }, [selectedCategory, mapReady, fetchMarkers]);

  /* ── 切换地图样式 ── */
  const toggleMapStyle = useCallback(
    (style: 'street' | 'satellite') => {
      if (!map.current || style === mapStyle) return;
      setMapStyle(style);
      const styleObj =
        style === 'satellite'
          ? {
              version: 8,
              sources: {
                satellite: {
                  type: 'raster',
                  tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
                  tileSize: 256,
                  attribution: '&copy; Esri',
                },
              },
              layers: [{ id: 'satellite-tiles', type: 'raster', source: 'satellite', minzoom: 0, maxzoom: 19 }],
            }
          : {
              version: 8,
              sources: {
                osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '&copy; OSM' },
              },
              layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19 }],
            };
      map.current.setStyle(styleObj as any);
      map.current.once('style.load', () => {
        const bounds = map.current!.getBounds();
        fetchMarkers(bounds, selectedCategory ?? undefined);
      });
    },
    [mapStyle, fetchMarkers, selectedCategory]
  );

  /* ── 定位 ── */
  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation || !map.current) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => map.current!.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 16 }),
      () => map.current!.flyTo({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM })
    );
  }, []);

  /* ── 缩放 ── */
  const handleZoomIn = useCallback(() => map.current?.zoomIn(), []);
  const handleZoomOut = useCallback(() => map.current?.zoomOut(), []);

  /* ── 底部面板高度映射 ── */
  const sheetHeights = { peek: '0px', half: '260px', full: '70vh' };

  const cat = selectedMarker ? CATEGORY_MAP[selectedMarker.category_id] : null;

  return (
    <div className="relative h-[calc(100vh-4rem)] -m-4 md:-m-6 overflow-hidden bg-bg-body">
      {/* ── 加载骨架 ── */}
      {!mapReady && <MapSkeleton />}

      {/* ── 浮动搜索栏（毛玻璃） ── */}
      <div className="absolute top-3 left-3 right-3 z-20 animate-slide-down">
        <div className="flex items-center gap-2 px-4 h-12 bg-white/75 backdrop-blur-lg rounded-2xl shadow-float border border-white/50 transition-all duration-300 focus-within:bg-white/90 focus-within:shadow-float focus-within:ring-2 focus-within:ring-primary/20">
          <Search size={18} className="text-text-muted flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索地点、帖子..."
            className="flex-1 bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="p-1 rounded-full hover:bg-black/5 transition-colors">
              <X size={14} className="text-text-muted" />
            </button>
          )}
        </div>
      </div>

      {/* ── 分类筛选条（浮动在地图上） ── */}
      <div className="absolute top-[68px] left-0 right-0 z-20 animate-fade-in">
        <div className="flex gap-2 px-3 py-1.5 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
              selectedCategory === null
                ? 'bg-primary text-white shadow-warm scale-105'
                : 'bg-white/70 backdrop-blur-md text-text-sub border border-white/50 hover:bg-white/90'
            }`}
          >
            全部
          </button>
          {CATEGORIES.map((c) => {
            const isActive = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(isActive ? null : c.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                  isActive
                    ? 'text-white shadow-warm scale-105'
                    : 'border border-white/50 hover:scale-105'
                }`}
                style={
                  isActive
                    ? { backgroundColor: c.color }
                    : { backgroundColor: `${c.bg}CC`, color: c.color, backdropFilter: 'blur(8px)' }
                }
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 地图容器 ── */}
      <div ref={mapContainer} className="w-full h-full" />

      {/* ── 加载指示器 ── */}
      {loading && mapReady && (
        <div className="absolute top-[120px] right-3 z-20 animate-fade-in">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-md rounded-full shadow-warm border border-white/50">
            <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            <span className="text-xs text-text-sub">加载中</span>
          </div>
        </div>
      )}

      {/* ── 右侧控制按钮 ── */}
      <div className="absolute bottom-28 right-3 z-20 flex flex-col gap-2">
        {/* 图层切换 */}
        <div className="relative">
          <button
            onClick={() => setShowLayerToggle(!showLayerToggle)}
            className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-xl shadow-warm border border-white/50 flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all duration-200"
            aria-label="图层"
          >
            <Layers size={18} className="text-text-main" />
          </button>
          {showLayerToggle && (
            <div className="absolute bottom-12 right-0 bg-white/90 backdrop-blur-lg rounded-xl shadow-float border border-white/50 p-1.5 min-w-[120px] animate-scale-in">
              {(['street', 'satellite'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    toggleMapStyle(s);
                    setShowLayerToggle(false);
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                    mapStyle === s
                      ? 'bg-primary-light text-primary'
                      : 'text-text-sub hover:bg-bg-muted'
                  }`}
                >
                  {s === 'street' ? '🗺️ 街道' : '🛰️ 卫星'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 缩放 + */}
        <button
          onClick={handleZoomIn}
          className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-t-xl shadow-warm border border-white/50 border-b-0 flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all duration-200"
          aria-label="放大"
        >
          <Plus size={18} className="text-text-main" />
        </button>
        {/* 缩放 - */}
        <button
          onClick={handleZoomOut}
          className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-b-xl shadow-warm border border-white/50 flex items-center justify-center hover:bg-white/95 active:scale-95 transition-all duration-200"
          aria-label="缩小"
        >
          <Minus size={18} className="text-text-main" />
        </button>
      </div>

      {/* ── 定位按钮（脉冲动画） ── */}
      <button
        onClick={handleGeolocate}
        className="absolute bottom-28 left-3 z-20 group"
        aria-label="定位"
      >
        <span className="absolute inset-0 rounded-xl bg-primary/20 animate-ping-slow" />
        <span className="relative flex w-10 h-10 bg-white/80 backdrop-blur-md rounded-xl shadow-warm border border-white/50 items-center justify-center hover:bg-white/95 active:scale-95 transition-all duration-200">
          <Navigation size={18} className="text-primary" />
        </span>
      </button>

      {/* ── 底部面板 ── */}
      {selectedMarker && (
        <div
          className="absolute bottom-0 left-0 right-0 z-30 transition-all duration-500 ease-out"
          style={{ height: sheetHeights[bottomSheetHeight] }}
        >
          {/* 拖拽手柄 */}
          <div className="flex justify-center pt-2 pb-1">
            <button
              onClick={() => {
                if (bottomSheetHeight === 'peek') setBottomSheetHeight('half');
                else if (bottomSheetHeight === 'half') setBottomSheetHeight('full');
                else setBottomSheetHeight('half');
              }}
              className="w-10 h-1.5 rounded-full bg-text-muted/30 hover:bg-text-muted/50 transition-colors"
            />
          </div>

          <div className="h-full bg-white/90 backdrop-blur-xl rounded-t-3xl shadow-float border-t border-white/60 overflow-hidden animate-slide-up">
            <div className="px-5 pt-2 pb-4">
              {/* 顶部操作行 */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {cat && (
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      {cat.name}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-xs text-text-muted">
                    <MapPin size={12} />
                    {selectedMarker.location_name}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedMarker(null);
                    setBottomSheetHeight('peek');
                  }}
                  className="p-1.5 rounded-lg hover:bg-bg-muted transition-colors"
                >
                  <X size={16} className="text-text-muted" />
                </button>
              </div>

              {/* 标题 */}
              <h3 className="text-lg font-bold text-text-main mb-3 leading-snug">
                {selectedMarker.title}
              </h3>

              {/* 封面图 */}
              {selectedMarker.cover_image && (
                <div className="mb-3 rounded-xl overflow-hidden">
                  <img
                    src={selectedMarker.cover_image}
                    alt={selectedMarker.title}
                    className="w-full h-32 object-cover"
                  />
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex items-center gap-4 text-text-sub">
                <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors">
                  <Heart size={16} />
                  <span>点赞</span>
                </button>
                <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors">
                  <MessageCircle size={16} />
                  <span>评论</span>
                </button>
                <button className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors">
                  <Clock size={16} />
                  <span>详情</span>
                </button>
              </div>

              {/* 查看详情按钮 */}
              <button
                onClick={() => navigate(`/posts/${selectedMarker.post_id}`)}
                className="mt-4 w-full h-11 bg-gradient-to-r from-primary to-primary/90 text-white text-sm font-medium rounded-xl shadow-warm hover:shadow-warm-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                查看详情
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPage;
