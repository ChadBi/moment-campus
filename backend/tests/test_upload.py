import io
import pytest
from httpx import AsyncClient
from PIL import Image


def _make_image(fmt: str = "JPEG", size: tuple = (100, 100), color: str = "red") -> io.BytesIO:
    """Helper: create an in-memory image."""
    img = Image.new("RGB", size, color=color)
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    buf.seek(0)
    return buf


# --- 上传图片成功 ---


@pytest.mark.asyncio
async def test_upload_image_jpeg(client: AsyncClient, auth_headers: dict):
    """测试上传JPEG图片成功"""
    buf = _make_image("JPEG")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.jpg", buf, "image/jpeg")},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "url" in data
    assert "filename" in data
    assert "file_size" in data
    assert data["url"].startswith("/uploads/")


@pytest.mark.asyncio
async def test_upload_image_png(client: AsyncClient, auth_headers: dict):
    """测试上传PNG图片成功"""
    buf = _make_image("PNG")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.png", buf, "image/png")},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    assert "url" in data


@pytest.mark.asyncio
async def test_upload_image_gif(client: AsyncClient, auth_headers: dict):
    """测试上传GIF图片成功"""
    img = Image.new("RGB", (100, 100), color="blue")
    buf = io.BytesIO()
    img.save(buf, format="GIF")
    buf.seek(0)
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.gif", buf, "image/gif")},
        headers=auth_headers,
    )
    assert response.status_code == 200


# --- 上传图片失败 ---


@pytest.mark.asyncio
async def test_upload_image_unauthorized(client: AsyncClient):
    """测试未认证上传图片返回401"""
    buf = _make_image("JPEG")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.jpg", buf, "image/jpeg")},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_upload_image_invalid_format(client: AsyncClient, auth_headers: dict):
    """测试上传不支持的图片格式返回400"""
    buf = io.BytesIO(b"not an image content")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.txt", buf, "text/plain")},
        headers=auth_headers,
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_upload_image_webp_not_allowed(client: AsyncClient, auth_headers: dict):
    """测试上传WEBP格式返回400（不在允许列表中）"""
    buf = _make_image("WEBP")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.webp", buf, "image/webp")},
        headers=auth_headers,
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_upload_image_corrupted(client: AsyncClient, auth_headers: dict):
    """测试上传损坏的图片文件返回400"""
    buf = io.BytesIO(b"this is not a valid image file content at all")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("corrupt.jpg", buf, "image/jpeg")},
        headers=auth_headers,
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_upload_image_returns_thumbnail(client: AsyncClient, auth_headers: dict):
    """测试上传图片返回缩略图URL"""
    buf = _make_image("JPEG")
    response = await client.post(
        "/api/v1/upload/image",
        files={"file": ("test.jpg", buf, "image/jpeg")},
        headers=auth_headers,
    )
    assert response.status_code == 200
    data = response.json()
    # thumbnail_url may be None if thumbnail generation fails, but the field should exist
    assert "thumbnail_url" in data
