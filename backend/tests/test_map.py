import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_get_map_markers_no_data(client: AsyncClient):
    """测试获取地图标记（无数据）"""
    response = await client.get(
        "/api/v1/map/markers?north=40.0&south=39.0&east=117.0&west=116.0"
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 0


@pytest.mark.asyncio
async def test_get_map_markers_with_data(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict, test_location: dict):
    """测试获取地图标记（有数据）"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        location_id=test_location["id"],
        title="地图标记测试帖子",
        content="地图标记测试内容，至少十个字符",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get(
        f"/api/v1/map/markers?north=40.0&south=39.0&east=117.0&west=116.0"
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    marker = data[0]
    assert "post_id" in marker
    assert "title" in marker
    assert "latitude" in marker
    assert "longitude" in marker
    assert "location_name" in marker
    assert "category_id" in marker


@pytest.mark.asyncio
async def test_get_map_markers_out_of_bounds(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict, test_location: dict):
    """测试边界外的地图标记"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        location_id=test_location["id"],
        title="边界外测试帖子",
        content="边界外测试内容，至少十个字符",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    # 使用不包含测试位置的边界
    response = await client.get(
        "/api/v1/map/markers?north=10.0&south=9.0&east=10.0&west=9.0"
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 0


@pytest.mark.asyncio
async def test_get_map_markers_with_category_filter(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict, test_location: dict):
    """测试按分类筛选地图标记"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        location_id=test_location["id"],
        title="分类筛选地图帖子",
        content="分类筛选地图内容，至少十个字符",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get(
        f"/api/v1/map/markers?north=40.0&south=39.0&east=117.0&west=116.0&category_id={test_category['id']}"
    )
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_get_map_markers_missing_params(client: AsyncClient):
    """测试缺少边界参数返回422"""
    response = await client.get("/api/v1/map/markers")
    assert response.status_code == 422
