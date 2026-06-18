import pytest
from httpx import AsyncClient


# --- 获取待审核帖子 ---


@pytest.mark.asyncio
async def test_get_pending_posts(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试管理员获取待审核帖子"""
    # 创建一个帖子（默认pending状态）
    await client.post(
        "/api/v1/posts",
        json={
            "title": "待审核帖子标题",
            "content": "待审核帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )

    response = await client.get(
        "/api/v1/admin/posts/pending",
        headers=admin_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["total"] >= 1


@pytest.mark.asyncio
async def test_get_pending_posts_non_admin(client: AsyncClient, auth_headers: dict):
    """测试非管理员获取待审核帖子返回403"""
    response = await client.get(
        "/api/v1/admin/posts/pending",
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_get_pending_posts_unauthorized(client: AsyncClient):
    """测试未认证获取待审核帖子返回401"""
    response = await client.get("/api/v1/admin/posts/pending")
    assert response.status_code == 401


# --- 审核通过帖子 ---


@pytest.mark.asyncio
async def test_approve_post(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试管理员审核通过帖子"""
    # 创建帖子
    post_resp = await client.post(
        "/api/v1/posts",
        json={
            "title": "待审核通过的帖子",
            "content": "待审核通过的帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )
    post_id = post_resp.json()["id"]

    # 管理员审核通过
    response = await client.put(
        f"/api/v1/admin/posts/{post_id}/approve",
        json={"reason": "内容合规"},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert "审核通过" in response.json()["message"]


@pytest.mark.asyncio
async def test_approve_post_non_admin(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试非管理员审核通过返回403"""
    response = await client.put(
        f"/api/v1/admin/posts/{test_post['id']}/approve",
        json={"reason": "非法操作"},
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_approve_post_not_found(client: AsyncClient, admin_headers: dict):
    """测试审核不存在的帖子返回404"""
    response = await client.put(
        "/api/v1/admin/posts/99999/approve",
        json={"reason": "不存在"},
        headers=admin_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_approve_already_approved_post(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试审核已通过的帖子返回400"""
    # 创建帖子
    post_resp = await client.post(
        "/api/v1/posts",
        json={
            "title": "已通过帖子",
            "content": "已通过帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )
    post_id = post_resp.json()["id"]

    # 第一次审核通过
    await client.put(
        f"/api/v1/admin/posts/{post_id}/approve",
        json={"reason": "通过"},
        headers=admin_headers,
    )

    # 第二次审核通过
    response = await client.put(
        f"/api/v1/admin/posts/{post_id}/approve",
        json={"reason": "再次通过"},
        headers=admin_headers,
    )
    assert response.status_code == 400


# --- 审核拒绝帖子 ---


@pytest.mark.asyncio
async def test_reject_post(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试管理员审核拒绝帖子"""
    # 创建帖子
    post_resp = await client.post(
        "/api/v1/posts",
        json={
            "title": "待拒绝帖子",
            "content": "待拒绝帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )
    post_id = post_resp.json()["id"]

    # 管理员审核拒绝
    response = await client.put(
        f"/api/v1/admin/posts/{post_id}/reject",
        json={"reason": "内容违规"},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert "已拒绝" in response.json()["message"]


@pytest.mark.asyncio
async def test_reject_post_missing_reason(client: AsyncClient, admin_headers: dict, test_post: dict):
    """测试拒绝帖子缺少原因返回422"""
    response = await client.put(
        f"/api/v1/admin/posts/{test_post['id']}/reject",
        json={},
        headers=admin_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_reject_post_non_admin(client: AsyncClient, auth_headers: dict, test_post: dict):
    """测试非管理员拒绝帖子返回403"""
    response = await client.put(
        f"/api/v1/admin/posts/{test_post['id']}/reject",
        json={"reason": "非法操作"},
        headers=auth_headers,
    )
    assert response.status_code == 403


# --- 获取用户列表 ---


@pytest.mark.asyncio
async def test_get_users(client: AsyncClient, admin_headers: dict, test_user: dict):
    """测试管理员获取用户列表"""
    response = await client.get(
        "/api/v1/admin/users",
        headers=admin_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["total"] >= 1


@pytest.mark.asyncio
async def test_get_users_non_admin(client: AsyncClient, auth_headers: dict):
    """测试非管理员获取用户列表返回403"""
    response = await client.get(
        "/api/v1/admin/users",
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_get_users_filter_by_active(client: AsyncClient, admin_headers: dict):
    """测试按启用状态筛选用户"""
    response = await client.get(
        "/api/v1/admin/users?is_active=true",
        headers=admin_headers,
    )
    assert response.status_code == 200
    data = response.json()
    for user in data["items"]:
        assert user["is_active"] is True


# --- 禁用/启用用户 ---


@pytest.mark.asyncio
async def test_toggle_user_active(client: AsyncClient, admin_headers: dict, second_user: dict):
    """测试管理员禁用用户"""
    from app.core.security import decode_token
    payload = decode_token(second_user["access_token"])
    user_id = int(payload["sub"])

    response = await client.put(
        f"/api/v1/admin/users/{user_id}/toggle-active",
        json={"is_active": False, "reason": "违规操作"},
        headers=admin_headers,
    )
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_toggle_user_active_non_admin(client: AsyncClient, auth_headers: dict):
    """测试非管理员禁用用户返回403"""
    response = await client.put(
        "/api/v1/admin/users/1/toggle-active",
        json={"is_active": False},
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_toggle_user_active_self(client: AsyncClient, admin_headers: dict, test_admin: dict):
    """测试管理员不能禁用自己返回400"""
    response = await client.put(
        f"/api/v1/admin/users/{test_admin['id']}/toggle-active",
        json={"is_active": False, "reason": "不能禁用自己"},
        headers=admin_headers,
    )
    assert response.status_code == 400
    assert "不能修改自己的状态" in response.json()["detail"]


@pytest.mark.asyncio
async def test_toggle_user_active_not_found(client: AsyncClient, admin_headers: dict):
    """测试禁用不存在的用户返回404"""
    response = await client.put(
        "/api/v1/admin/users/99999/toggle-active",
        json={"is_active": False, "reason": "不存在"},
        headers=admin_headers,
    )
    assert response.status_code == 404


# --- 获取举报列表 ---


@pytest.mark.asyncio
async def test_get_reports(client: AsyncClient, admin_headers: dict):
    """测试管理员获取举报列表"""
    response = await client.get(
        "/api/v1/admin/reports",
        headers=admin_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


@pytest.mark.asyncio
async def test_get_reports_non_admin(client: AsyncClient, auth_headers: dict):
    """测试非管理员获取举报列表返回403"""
    response = await client.get(
        "/api/v1/admin/reports",
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_get_reports_filter_by_status(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_post: dict):
    """测试按状态筛选举报"""
    # 创建举报
    await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )

    response = await client.get(
        "/api/v1/admin/reports?status=pending",
        headers=admin_headers,
    )
    assert response.status_code == 200


# --- 处理举报 ---


@pytest.mark.asyncio
async def test_handle_report_dismiss(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_post: dict):
    """测试管理员驳回举报"""
    # 创建举报
    await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )

    # 获取举报ID
    reports_resp = await client.get(
        "/api/v1/admin/reports?status=pending",
        headers=admin_headers,
    )
    report_id = reports_resp.json()["items"][0]["id"]

    # 驳回举报
    response = await client.put(
        f"/api/v1/admin/reports/{report_id}/handle",
        json={"action": "dismiss", "reason": "举报不成立"},
        headers=admin_headers,
    )
    assert response.status_code == 200
    assert "已处理" in response.json()["message"]


@pytest.mark.asyncio
async def test_handle_report_delete_post(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试管理员处理举报并删除帖子"""
    # 创建帖子
    post_resp = await client.post(
        "/api/v1/posts",
        json={
            "title": "被举报帖子",
            "content": "被举报帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )
    post_id = post_resp.json()["id"]

    # 举报帖子
    await client.post(
        f"/api/v1/posts/{post_id}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )

    # 获取举报ID
    reports_resp = await client.get(
        "/api/v1/admin/reports?status=pending",
        headers=admin_headers,
    )
    report_id = reports_resp.json()["items"][0]["id"]

    # 处理举报：删除帖子
    response = await client.put(
        f"/api/v1/admin/reports/{report_id}/handle",
        json={"action": "delete_post", "reason": "确认违规，删除帖子"},
        headers=admin_headers,
    )
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_handle_report_non_admin(client: AsyncClient, auth_headers: dict):
    """测试非管理员处理举报返回403"""
    response = await client.put(
        "/api/v1/admin/reports/1/handle",
        json={"action": "dismiss", "reason": "非法操作"},
        headers=auth_headers,
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_handle_report_not_found(client: AsyncClient, admin_headers: dict):
    """测试处理不存在的举报返回404"""
    response = await client.put(
        "/api/v1/admin/reports/99999/handle",
        json={"action": "dismiss", "reason": "不存在"},
        headers=admin_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_handle_report_invalid_action(client: AsyncClient, admin_headers: dict):
    """测试无效处理动作返回422"""
    response = await client.put(
        "/api/v1/admin/reports/1/handle",
        json={"action": "invalid_action", "reason": "无效动作"},
        headers=admin_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_handle_report_already_handled(client: AsyncClient, admin_headers: dict, auth_headers: dict, test_post: dict):
    """测试处理已处理的举报返回400"""
    # 创建举报
    await client.post(
        f"/api/v1/posts/{test_post['id']}/report",
        json={"report_type": "spam"},
        headers=auth_headers,
    )

    # 获取举报ID
    reports_resp = await client.get(
        "/api/v1/admin/reports?status=pending",
        headers=admin_headers,
    )
    report_id = reports_resp.json()["items"][0]["id"]

    # 第一次处理
    await client.put(
        f"/api/v1/admin/reports/{report_id}/handle",
        json={"action": "dismiss", "reason": "第一次处理"},
        headers=admin_headers,
    )

    # 第二次处理
    response = await client.put(
        f"/api/v1/admin/reports/{report_id}/handle",
        json={"action": "dismiss", "reason": "重复处理"},
        headers=admin_headers,
    )
    assert response.status_code == 400
