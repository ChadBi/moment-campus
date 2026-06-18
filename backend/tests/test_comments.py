import pytest
from httpx import AsyncClient


# --- 获取评论列表 ---


@pytest.mark.asyncio
async def test_get_comments_empty(client: AsyncClient, test_post: dict):
    """测试获取空评论列表"""
    response = await client.get(f"/api/v1/posts/{test_post['id']}/comments")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["total"] == 0


@pytest.mark.asyncio
async def test_get_comments_post_not_found(client: AsyncClient):
    """测试获取不存在帖子的评论返回404"""
    response = await client.get("/api/v1/posts/99999/comments")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_comments_pagination(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试评论分页"""
    # 创建几条评论
    for i in range(3):
        await client.post(
            f"/api/v1/posts/{test_post['id']}/comments",
            json={"content": f"评论内容 {i}"},
            headers=auth_headers,
        )

    response = await client.get(
        f"/api/v1/posts/{test_post['id']}/comments?page=1&page_size=2"
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) <= 2
    assert data["page"] == 1
    assert data["page_size"] == 2


# --- 创建评论 ---


@pytest.mark.asyncio
async def test_create_comment_success(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试创建评论成功"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "这是一条测试评论"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["content"] == "这是一条测试评论"
    assert data["post_id"] == test_post["id"]


@pytest.mark.asyncio
async def test_create_comment_unauthenticated(client: AsyncClient, test_post: dict):
    """测试未认证创建评论返回401"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "未认证评论"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_create_comment_post_not_found(client: AsyncClient, auth_headers: dict):
    """测试对不存在的帖子评论返回404"""
    response = await client.post(
        "/api/v1/posts/99999/comments",
        json={"content": "不存在的帖子评论"},
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_create_comment_empty_content(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试空评论内容返回422"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": ""},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_comment_too_long(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试评论内容过长返回422"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "x" * 1001},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_reply_comment(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试创建回复评论"""
    # 先创建一条评论
    comment_resp = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "原始评论内容"},
        headers=auth_headers,
    )
    comment_id = comment_resp.json()["id"]

    # 创建回复
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={
            "content": "回复评论内容",
            "parent_id": comment_id,
        },
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["parent_id"] == comment_id


@pytest.mark.asyncio
async def test_create_reply_to_nonexistent_parent(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试回复不存在的父评论返回404"""
    response = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={
            "content": "回复不存在的评论",
            "parent_id": 99999,
        },
        headers=auth_headers,
    )
    assert response.status_code == 404


# --- 删除评论 ---


@pytest.mark.asyncio
async def test_delete_comment_owner(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试评论作者删除评论"""
    # 创建评论
    comment_resp = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "待删除的评论"},
        headers=auth_headers,
    )
    comment_id = comment_resp.json()["id"]

    # 删除评论
    response = await client.delete(
        f"/api/v1/comments/{comment_id}",
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert "删除成功" in response.json()["message"]


@pytest.mark.asyncio
async def test_delete_comment_not_owner(client: AsyncClient, auth_headers: dict, second_auth_headers: dict, test_post: dict):
    """测试非评论作者删除评论返回403"""
    # 用户A创建评论
    comment_resp = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "用户A的评论"},
        headers=auth_headers,
    )
    comment_id = comment_resp.json()["id"]

    # 用户B尝试删除
    response = await client.delete(
        f"/api/v1/comments/{comment_id}",
        headers=second_auth_headers,
    )
    assert response.status_code == 403
    assert "没有权限" in response.json()["detail"]


@pytest.mark.asyncio
async def test_delete_comment_not_found(client: AsyncClient, auth_headers: dict):
    """测试删除不存在的评论返回404"""
    response = await client.delete(
        "/api/v1/comments/99999",
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_delete_comment_unauthenticated(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试未认证删除评论返回401"""
    # 创建评论
    comment_resp = await client.post(
        f"/api/v1/posts/{test_post['id']}/comments",
        json={"content": "待测试删除的评论"},
        headers=auth_headers,
    )
    comment_id = comment_resp.json()["id"]

    # 未认证删除
    response = await client.delete(f"/api/v1/comments/{comment_id}")
    assert response.status_code == 401
