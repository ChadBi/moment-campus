import pytest
from httpx import AsyncClient


# --- 注册测试 ---


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient, test_school: dict):
    """测试用户注册成功"""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "newuser@example.com",
            "nickname": "新用户",
            "password": "securepassword",
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_register_duplicate_email(client: AsyncClient, test_user: dict, test_school: dict):
    """测试重复邮箱注册返回409"""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": test_user["email"],
            "nickname": "另一个昵称",
            "password": "anotherpassword",
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 409
    assert "已被注册" in response.json()["detail"]


@pytest.mark.asyncio
async def test_register_short_password(client: AsyncClient, test_school: dict):
    """测试密码过短返回422"""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "shortpw@example.com",
            "nickname": "短密码用户",
            "password": "12345",
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_register_short_nickname(client: AsyncClient, test_school: dict):
    """测试昵称过短返回422"""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "shortnick@example.com",
            "nickname": "一",
            "password": "validpassword",
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_register_invalid_email(client: AsyncClient, test_school: dict):
    """测试无效邮箱格式返回422"""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "not-an-email",
            "nickname": "无效邮箱",
            "password": "validpassword",
            "school_id": test_school["id"],
        },
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_register_missing_fields(client: AsyncClient):
    """测试缺少必填字段返回422"""
    response = await client.post(
        "/api/v1/auth/register",
        json={"email": "missing@example.com"},
    )
    assert response.status_code == 422


# --- 登录测试 ---


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient, test_user: dict):
    """测试登录成功"""
    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": test_user["email"],
            "password": test_user["password"],
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient, test_user: dict):
    """测试密码错误返回401"""
    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": test_user["email"],
            "password": "wrongpassword",
        },
    )
    assert response.status_code == 401
    assert "密码错误" in response.json()["detail"]


@pytest.mark.asyncio
async def test_login_nonexistent_email(client: AsyncClient):
    """测试不存在的邮箱登录返回401"""
    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "somepassword",
        },
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_login_disabled_user(client: AsyncClient, db_session, test_school: dict):
    """测试被禁用用户登录返回401"""
    from app.models.user import User
    from app.core.security import get_password_hash
    user = User(
        email="disabled@example.com",
        nickname="被禁用用户",
        password_hash=get_password_hash("testpassword"),
        school_id=test_school["id"],
        is_active=False,
    )
    db_session.add(user)
    await db_session.commit()

    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "disabled@example.com", "password": "testpassword"},
    )
    assert response.status_code == 401
    assert "禁用" in response.json()["detail"]


# --- 刷新Token测试 ---


@pytest.mark.asyncio
async def test_refresh_token_success(client: AsyncClient, test_user: dict):
    """测试刷新Token成功"""
    response = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": test_user["refresh_token"]},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data


@pytest.mark.asyncio
async def test_refresh_token_invalid(client: AsyncClient):
    """测试无效refresh_token返回401"""
    response = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "invalid.token.here"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_refresh_token_with_access_token(client: AsyncClient, test_user: dict):
    """测试使用access_token刷新返回401"""
    response = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": test_user["access_token"]},
    )
    assert response.status_code == 401
    assert "token 类型" in response.json()["detail"]


@pytest.mark.asyncio
async def test_refresh_token_empty(client: AsyncClient):
    """测试空refresh_token返回400"""
    response = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": ""},
    )
    assert response.status_code == 400


# --- 登出测试 ---


@pytest.mark.asyncio
async def test_logout(client: AsyncClient):
    """测试登出成功"""
    response = await client.post("/api/v1/auth/logout")
    assert response.status_code == 200
    assert "登出成功" in response.json()["message"]
