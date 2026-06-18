#!/usr/bin/env python3
"""种子数据 - 为集成测试创建基础数据"""
import asyncio
import sys
sys.path.insert(0, '/workspace/backend')

from app.database import async_session_maker, engine, Base
from app.models import *
from app.core.security import get_password_hash


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session_maker() as db:
        # 创建学校
        from sqlalchemy import select
        result = await db.execute(select(School).where(School.id == 1))
        if not result.scalar_one_or_none():
            school = School(
                id=1,
                name="测试大学",
                code="test-university",
                province="北京",
                city="北京",
                is_active=True,
            )
            db.add(school)
            await db.flush()
        
        # 创建分类
        categories_data = [
            {"name": "美食", "code": "food", "icon": "🍜", "sort_order": 1, "default_validity_days": 7},
            {"name": "活动", "code": "event", "icon": "🎉", "sort_order": 2, "default_validity_days": 30},
            {"name": "服务", "code": "service", "icon": "🔧", "sort_order": 3, "default_validity_days": 30},
            {"name": "学习", "code": "study", "icon": "📚", "sort_order": 4, "default_validity_days": 90},
            {"name": "失物招领", "code": "lostFound", "icon": "🔍", "sort_order": 5, "default_validity_days": 30},
            {"name": "社团", "code": "club", "icon": "🎭", "sort_order": 6, "default_validity_days": 180},
        ]
        for cat_data in categories_data:
            result = await db.execute(select(Category).where(Category.code == cat_data["code"]))
            if not result.scalar_one_or_none():
                cat = Category(
                    name=cat_data["name"],
                    code=cat_data["code"],
                    icon=cat_data["icon"],
                    sort_order=cat_data["sort_order"],
                    default_validity_days=cat_data["default_validity_days"],
                    is_active=True,
                )
                db.add(cat)
        
        await db.flush()
        
        # 创建地点
        locations_data = [
            {"name": "图书馆", "latitude": 39.9042, "longitude": 116.4074, "building": "图书馆", "floor": "1F"},
            {"name": "食堂", "latitude": 39.9052, "longitude": 116.4084, "building": "一食堂", "floor": "1F"},
            {"name": "教学楼A", "latitude": 39.9062, "longitude": 116.4064, "building": "教学楼A", "floor": "3F"},
        ]
        for loc_data in locations_data:
            result = await db.execute(select(Location).where(Location.name == loc_data["name"]))
            if not result.scalar_one_or_none():
                loc = Location(
                    school_id=1,
                    name=loc_data["name"],
                    latitude=loc_data["latitude"],
                    longitude=loc_data["longitude"],
                    building=loc_data["building"],
                    floor=loc_data["floor"],
                    is_verified=True,
                )
                db.add(loc)
        
        await db.commit()
        print("✅ 种子数据创建完成")


if __name__ == "__main__":
    asyncio.run(seed())
