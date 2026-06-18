import pytest
from httpx import AsyncClient


# --- 获取通知列表 ---


@pytest.mark.asyncio
async def test_get_notifications_empty(client: AsyncClient, auth_headers: dict):
    """测试获取空通知列表"""
    response = await client.get("/api/v1/notifications", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["total"] == 0


@pytest.mark.asyncio
async def test_get_notifications_unauthorized(client: AsyncClient):
    """测试未认证获取通知返回401"""
    response = await client.get("/api/v1/notifications")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_notifications_after_like(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试点赞后收到通知"""
    # 第二个用户点赞帖子
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    # 帖子作者查看通知
    response = await client.get("/api/v1/notifications", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    like_notifications = [n for n in data["items"] if n["type"] == "like"]
    assert len(like_notifications) >= 1


@pytest.mark.asyncio
async def test_get_notifications_filter_by_type(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试按类型筛选通知"""
    # 点赞创建通知
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    response = await client.get(
        "/api/v1/notifications?type=like",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    for item in data["items"]:
        assert item["type"] == "like"


@pytest.mark.asyncio
async def test_get_notifications_filter_unread(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试筛选未读通知"""
    # 点赞创建通知
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    response = await client.get(
        "/api/v1/notifications?is_read=false",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    for item in data["items"]:
        assert item["is_read"] is False


@pytest.mark.asyncio
async def test_get_notifications_pagination(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试通知分页"""
    # 创建通知
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    response = await client.get(
        "/api/v1/notifications?page=1&page_size=10",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["page"] == 1
    assert data["page_size"] == 10


# --- 标记通知已读 ---


@pytest.mark.asyncio
async def test_mark_notification_read(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试标记单个通知已读"""
    # 创建通知
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    # 获取通知ID
    notif_resp = await client.get("/api/v1/notifications", headers=auth_headers)
    notification_id = notif_resp.json()["items"][0]["id"]

    # 标记已读
    response = await client.put(
        f"/api/v1/notifications/{notification_id}/read",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert "已标记为已读" in response.json()["message"]


@pytest.mark.asyncio
async def test_mark_notification_read_not_found(client: AsyncClient, auth_headers: dict):
    """测试标记不存在的通知已读返回404"""
    response = await client.put(
        "/api/v1/notifications/99999/read",
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_mark_notification_read_unauthorized(client: AsyncClient):
    """测试未认证标记通知已读返回401"""
    response = await client.put("/api/v1/notifications/1/read")
    assert response.status_code == 401


# --- 标记全部已读 ---


@pytest.mark.asyncio
async def test_mark_all_notifications_read(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试标记全部通知已读"""
    # 创建通知
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    # 标记全部已读
    response = await client.put(
        "/api/v1/notifications/read-all",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert "已标记" in response.json()["message"]

    # 验证全部已读
    notif_resp = await client.get(
        "/api/v1/notifications?is_read=false",
        headers=auth_headers,
    )
    assert notif_resp.json()["total"] == 0


@pytest.mark.asyncio
async def test_mark_all_notifications_read_unauthorized(client: AsyncClient):
    """测试未认证标记全部已读返回401"""
    response = await client.put("/api/v1/notifications/read-all")
    assert response.status_code == 401
