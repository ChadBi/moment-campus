import pytest
from httpx import AsyncClient


# --- 点赞测试 ---


@pytest.mark.asyncio
async def test_like_post(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试点赞帖子"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["post_id"] == test_post["id"]
    assert data["is_liked"] is True
    assert data["like_count"] >= 1


@pytest.mark.asyncio
async def test_unlike_post(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试取消点赞（切换）"""
    # 先点赞
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=auth_headers,
    )
    # 再取消点赞
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_liked"] is False
    assert data["like_count"] == 0


@pytest.mark.asyncio
async def test_like_post_unauthenticated(client: AsyncClient, test_post: dict):
    """测试未认证点赞返回401"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_like_nonexistent_post(client: AsyncClient, auth_headers: dict):
    """测试点赞不存在的帖子返回404"""
    response = await client.post(
        "/api/v1/posts/99999/like",
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_like_creates_notification(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试点赞他人帖子会创建通知"""
    # 第二个用户点赞第一个用户的帖子
    await client.post(
        f"/api/v1/posts/{test_post['id']}/like",
        headers=second_auth_headers,
    )

    # 帖子作者查看通知
    response = await client.get(
        "/api/v1/notifications",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    like_notifications = [n for n in data["items"] if n["type"] == "like"]
    assert len(like_notifications) >= 1


# --- 收藏测试 ---


@pytest.mark.asyncio
async def test_favorite_post(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试收藏帖子"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/favorite",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["post_id"] == test_post["id"]
    assert data["is_favorited"] is True
    assert data["favorite_count"] >= 1


@pytest.mark.asyncio
async def test_unfavorite_post(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试取消收藏（切换）"""
    # 先收藏
    await client.post(
        f"/api/v1/posts/{test_post['id']}/favorite",
        headers=auth_headers,
    )
    # 再取消收藏
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/favorite",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_favorited"] is False
    assert data["favorite_count"] == 0


@pytest.mark.asyncio
async def test_favorite_post_unauthenticated(client: AsyncClient, test_post: dict):
    """测试未认证收藏返回401"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/favorite",
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_favorite_nonexistent_post(client: AsyncClient, auth_headers: dict):
    """测试收藏不存在的帖子返回404"""
    response = await client.post(
        "/api/v1/posts/99999/favorite",
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_favorite_creates_notification(client: AsyncClient, second_auth_headers: dict, test_post: dict, auth_headers: dict):
    """测试收藏他人帖子会创建通知"""
    # 第二个用户收藏第一个用户的帖子
    await client.post(
        f"/api/v1/posts/{test_post['id']}/favorite",
        headers=second_auth_headers,
    )

    # 帖子作者查看通知
    response = await client.get(
        "/api/v1/notifications",
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    fav_notifications = [n for n in data["items"] if n["type"] == "favorite"]
    assert len(fav_notifications) >= 1


# --- 有效性确认测试 ---


@pytest.mark.asyncio
async def test_validate_post_valid(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试确认帖子有效"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/validate",
        json={"validation_type": "valid", "comment": "确认有效"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["post_id"] == test_post["id"]
    assert data["validation_type"] == "valid"
    assert data["comment"] == "确认有效"


@pytest.mark.asyncio
async def test_validate_post_invalid(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试确认帖子无效"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/validate",
        json={"validation_type": "invalid", "comment": "信息已过期"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["validation_type"] == "invalid"


@pytest.mark.asyncio
async def test_validate_post_uncertain(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试确认帖子不确定"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/validate",
        json={"validation_type": "uncertain"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["validation_type"] == "uncertain"


@pytest.mark.asyncio
async def test_validate_post_invalid_type(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试无效的确认类型返回422"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/validate",
        json={"validation_type": "bad_type"},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_validate_post_unauthenticated(client: AsyncClient, test_post: dict):
    """测试未认证确认返回401"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/validate",
        json={"validation_type": "valid"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_validate_nonexistent_post(client: AsyncClient, auth_headers: dict):
    """测试确认不存在的帖子返回404"""
    response = await client.post(
        "/api/v1/posts/99999/validate",
        json={"validation_type": "valid"},
        headers=auth_headers,
    )
    assert response.status_code == 404


# --- 举报测试 ---


@pytest.mark.asyncio
async def test_report_post(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试举报帖子"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={
            "report_type": "spam",
            "description": "这是垃圾信息",
        },
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert "举报已提交" in response.json()["message"]


@pytest.mark.asyncio
async def test_report_post_all_types(client: AsyncClient, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试所有举报类型"""
    report_types = ["spam", "abuse", "harassment", "false_info", "other"]
    for rt in report_types:
        # 每次创建一个新帖子来举报
        post_resp = await client.post(
            "/api/v1/posts",
            json={
                "title": f"举报测试帖子 {rt}",
                "content": "举报测试帖子内容，至少十个字符",
                "category_id": test_category["id"],
                "post_type_id": test_post_type["id"],
            },
            headers=auth_headers,
        )
        post_id = post_resp.json()["id"]

        response = await client.post(
            f"/api/v1/posts/{post_id}/report",
            json={"report_type": rt},
            headers=auth_headers,
        )
        assert response.status_code == 200


@pytest.mark.asyncio
async def test_report_post_invalid_type(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试无效举报类型返回422"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "invalid_type"},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_report_post_duplicate(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试重复举报返回400"""
    # 第一次举报
    await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )
    # 第二次举报
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )
    assert response.status_code == 400
    assert "已举报" in response.json()["detail"]


@pytest.mark.asyncio
async def test_report_post_unauthenticated(client: AsyncClient, test_post: dict):
    """测试未认证举报返回401"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_report_nonexistent_post(client: AsyncClient, auth_headers: dict):
    """测试举报不存在的帖子返回404"""
    response = await client.post(
        "/api/v1/posts/99999/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )
    assert response.status_code == 404
