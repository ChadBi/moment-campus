import pytest
from httpx import AsyncClient


# --- 获取当前用户信息 ---


@pytest.mark.asyncio
async def test_get_current_user_info(client: AsyncClient, auth_headers: dict, test_user: dict):
    """测试获取当前用户信息成功"""
    response = await client.get("/api/v1/users/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user["email"]
    assert data["nickname"] == test_user["nickname"]
    assert "id" in data
    assert "role" in data
    assert "is_active" in data


@pytest.mark.asyncio
async def test_get_current_user_unauthorized(client: AsyncClient):
    """测试未认证获取用户信息返回401"""
    response = await client.get("/api/v1/users/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_current_user_invalid_token(client: AsyncClient):
    """测试无效Token获取用户信息返回401"""
    response = await client.get(
        "/api/v1/users/me",
        headers={"Authorization": "Bearer invalid.token.here"},
    )
    assert response.status_code == 401


# --- 更新用户信息 ---


@pytest.mark.asyncio
async def test_update_user_info(client: AsyncClient, auth_headers: dict):
    """测试更新用户信息成功"""
    response = await client.put(
        "/api/v1/users/me",
        json={"nickname": "新昵称", "bio": "这是我的个人简介"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["nickname"] == "新昵称"
    assert data["bio"] == "这是我的个人简介"


@pytest.mark.asyncio
async def test_update_user_info_partial(client: AsyncClient, auth_headers: dict):
    """测试部分更新用户信息"""
    response = await client.put(
        "/api/v1/users/me",
        json={"bio": "只更新简介"},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["bio"] == "只更新简介"


@pytest.mark.asyncio
async def test_update_user_info_unauthorized(client: AsyncClient):
    """测试未认证更新用户信息返回401"""
    response = await client.put(
        "/api/v1/users/me",
        json={"nickname": "未认证"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_update_user_info_short_nickname(client: AsyncClient, auth_headers: dict):
    """测试昵称过短返回422"""
    response = await client.put(
        "/api/v1/users/me",
        json={"nickname": "一"},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_update_user_info_long_bio(client: AsyncClient, auth_headers: dict):
    """测试简介过长返回422"""
    response = await client.put(
        "/api/v1/users/me",
        json={"bio": "x" * 201},
        headers=auth_headers,
    )
    assert response.status_code == 422


# --- 上传头像 ---


@pytest.mark.asyncio
async def test_upload_avatar_success(client: AsyncClient, auth_headers: dict):
    """测试上传头像成功"""
    import io
    from PIL import Image
    img = Image.new("RGB", (100, 100), color="red")
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    response = await client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("avatar.jpg", buf, "image/jpeg")},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "头像上传成功" in data["message"]
    assert "avatar_url" in data["data"]


@pytest.mark.asyncio
async def test_upload_avatar_unauthorized(client: AsyncClient):
    """测试未认证上传头像返回401"""
    import io
    from PIL import Image
    img = Image.new("RGB", (100, 100), color="red")
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    response = await client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("avatar.jpg", buf, "image/jpeg")},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_upload_avatar_invalid_format(client: AsyncClient, auth_headers: dict):
    """测试上传不支持的图片格式返回400"""
    import io
    buf = io.BytesIO(b"not an image")
    response = await client.post(
        "/api/v1/users/me/avatar",
        files={"file": ("file.txt", buf, "text/plain")},
        headers=auth_headers,
    )
    assert response.status_code == 400


# --- 获取我的帖子 ---


@pytest.mark.asyncio
async def test_get_my_posts(client: AsyncClient, auth_headers: dict):
    """测试获取我的帖子列表"""
    response = await client.get("/api/v1/users/me/posts", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert "page" in data


@pytest.mark.asyncio
async def test_get_my_posts_unauthorized(client: AsyncClient):
    """测试未认证获取我的帖子返回401"""
    response = await client.get("/api/v1/users/me/posts")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_my_posts_with_posts(client: AsyncClient, auth_headers: dict, test_category: dict, test_post_type: dict):
    """测试获取我的帖子列表包含已创建的帖子"""
    # 创建一个帖子
    await client.post(
        "/api/v1/posts",
        json={
            "title": "我的帖子标题",
            "content": "我的帖子内容，至少十个字符",
            "category_id": test_category["id"],
            "post_type_id": test_post_type["id"],
        },
        headers=auth_headers,
    )

    response = await client.get("/api/v1/users/me/posts", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1


# --- 获取我的收藏 ---


@pytest.mark.asyncio
async def test_get_my_favorites(client: AsyncClient, auth_headers: dict):
    """测试获取我的收藏列表"""
    response = await client.get("/api/v1/users/me/favorites", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


@pytest.mark.asyncio
async def test_get_my_favorites_unauthorized(client: AsyncClient):
    """测试未认证获取我的收藏返回401"""
    response = await client.get("/api/v1/users/me/favorites")
    assert response.status_code == 401
