import pytest
from httpx import AsyncClient


# --- 分类测试 ---


@pytest.mark.asyncio
async def test_get_categories(client: AsyncClient, test_category: dict):
    """测试获取分类列表"""
    response = await client.get("/api/v1/categories")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    cat = data[0]
    assert "id" in cat
    assert "name" in cat
    assert "code" in cat
    assert "icon" in cat


@pytest.mark.asyncio
async def test_get_categories_only_active(client: AsyncClient, db_session):
    """测试只返回启用的分类"""
    from app.models.category import Category
    active_cat = Category(name="启用分类", code="active-cat", icon="✅", is_active=True)
    inactive_cat = Category(name="禁用分类", code="inactive-cat", icon="❌", is_active=False)
    db_session.add_all([active_cat, inactive_cat])
    await db_session.commit()

    response = await client.get("/api/v1/categories")
    assert response.status_code == 200
    data = response.json()
    codes = [c["code"] for c in data]
    assert "active-cat" in codes
    assert "inactive-cat" not in codes


# --- 地点列表测试 ---


@pytest.mark.asyncio
async def test_get_locations(client: AsyncClient, test_location: dict):
    """测试获取地点列表"""
    response = await client.get("/api/v1/locations")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    loc = data[0]
    assert "id" in loc
    assert "name" in loc
    assert "latitude" in loc
    assert "longitude" in loc


@pytest.mark.asyncio
async def test_get_locations_by_school(client: AsyncClient, test_location: dict, test_school: dict):
    """测试按学校筛选地点"""
    response = await client.get(f"/api/v1/locations?school_id={test_school['id']}")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1


@pytest.mark.asyncio
async def test_get_locations_by_nonexistent_school(client: AsyncClient):
    """测试按不存在的学校筛选返回空列表"""
    response = await client.get("/api/v1/locations?school_id=99999")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 0


# --- 创建地点测试 ---


@pytest.mark.asyncio
async def test_create_location(client: AsyncClient, auth_headers: dict, test_school: dict):
    """测试创建地点成功"""
    response = await client.post(
        "/api/v1/locations",
        json={
            "name": "新教学楼",
            "latitude": 39.9042,
            "longitude": 116.4074,
            "description": "新教学楼描述",
            "building": "B栋",
            "floor": "5",
            "school_id": test_school["id"],
        },
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "新教学楼"
    assert data["building"] == "B栋"
    assert data["floor"] == "5"


@pytest.mark.asyncio
async def test_create_location_unauthenticated(client: AsyncClient, test_school: dict):
    """测试未认证创建地点返回401"""
    response = await client.post(
        "/api/v1/locations",
        json={
            "name": "未认证地点",
            "latitude": 39.9042,
            "longitude": 116.4074,
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_create_location_nonexistent_school(client: AsyncClient, auth_headers: dict):
    """测试创建地点使用不存在的学校返回404"""
    response = await client.post(
        "/api/v1/locations",
        json={
            "name": "无效学校地点",
            "latitude": 39.9042,
            "longitude": 116.4074,
            "school_id": 99999,
        },
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_create_location_empty_name(client: AsyncClient, auth_headers: dict, test_school: dict):
    """测试创建地点名称为空返回422"""
    response = await client.post(
        "/api/v1/locations",
        json={
            "name": "",
            "latitude": 39.9042,
            "longitude": 116.4074,
            "school_id": test_school["id"],
        },
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_location_missing_fields(client: AsyncClient, auth_headers: dict):
    """测试创建地点缺少必填字段返回422"""
    response = await client.post(
        "/api/v1/locations",
        json={"name": "缺少经纬度"},
        headers=auth_headers,
    )
    assert response.status_code == 422
