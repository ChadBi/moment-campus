import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_search_no_params(client: AsyncClient):
    """测试无参数搜索返回空结果"""
    response = await client.get("/api/v1/search")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


@pytest.mark.asyncio
async def test_search_with_keyword(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试关键词搜索"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        title="搜索关键词测试帖子",
        content="这是搜索测试的内容，包含特殊关键词Python",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get("/api/v1/search?keyword=Python")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1


@pytest.mark.asyncio
async def test_search_by_title(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试按标题搜索"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        title="独特的标题关键词XYZ",
        content="普通内容",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get("/api/v1/search?keyword=XYZ")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1


@pytest.mark.asyncio
async def test_search_no_results(client: AsyncClient):
    """测试搜索无结果"""
    response = await client.get("/api/v1/search?keyword=完全不存在的关键词XYZ123")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0
    assert data["items"] == []


@pytest.mark.asyncio
async def test_search_with_category_filter(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试按分类筛选搜索"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        title="分类筛选搜索帖子",
        content="分类筛选搜索内容，至少十个字符",
        status="published",
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get(f"/api/v1/search?category_id={test_category['id']}")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_search_sort_by_like_count(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试按点赞数排序搜索"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        title="排序搜索帖子",
        content="排序搜索内容，至少十个字符",
        status="published",
        like_count=100,
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get("/api/v1/search?sort_by=like_count&sort_order=desc")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_search_sort_by_view_count(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试按浏览数排序搜索"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    post = Post(
        user_id=user_id,
        school_id=test_school["id"],
        category_id=test_category["id"],
        post_type_id=test_post_type["id"],
        title="浏览数排序帖子",
        content="浏览数排序内容，至少十个字符",
        status="published",
        view_count=500,
    )
    db_session.add(post)
    await db_session.commit()

    response = await client.get("/api/v1/search?sort_by=view_count&sort_order=desc")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_search_invalid_sort_field(client: AsyncClient):
    """测试无效排序字段返回422"""
    response = await client.get("/api/v1/search?sort_by=invalid_field")
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_search_pagination(client: AsyncClient, db_session, test_user: dict, test_school: dict, test_category: dict, test_post_type: dict):
    """测试搜索分页"""
    from app.models.post import Post
    from app.core.security import decode_token
    payload = decode_token(test_user["access_token"])
    user_id = int(payload["sub"])
    for i in range(3):
        post = Post(
            user_id=user_id,
            school_id=test_school["id"],
            category_id=test_category["id"],
            post_type_id=test_post_type["id"],
            title=f"分页搜索帖子 {i}",
            content=f"分页搜索内容 {i}，至少十个字符",
            status="published",
        )
        db_session.add(post)
    await db_session.commit()

    response = await client.get("/api/v1/search?page=1&page_size=2")
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) <= 2
