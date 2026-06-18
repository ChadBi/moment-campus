#!/usr/bin/env python3
"""
此刻校园 · Moment Campus - 前后端联调集成测试
使用 httpx 测试 API + 前端服务连通性
"""
import httpx
import json
import time
import sys
import asyncio
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000/api/v1"
FRONTEND_URL = "http://localhost:5173"

# 测试结果统计
results = {"passed": 0, "failed": 0, "errors": []}


def test(name, condition, detail=""):
    if condition:
        results["passed"] += 1
        print(f"  ✅ {name}")
    else:
        results["failed"] += 1
        msg = f"  ❌ {name}" + (f" - {detail}" if detail else "")
        print(msg)
        results["errors"].append(name)


async def run_tests():
    async with httpx.AsyncClient(timeout=30.0) as client:
        print("\n" + "=" * 60)
        print("此刻校园 · Moment Campus - 前后端联调集成测试")
        print("=" * 60)

        # ========== 1. 基础连通性测试 ==========
        print("\n📡 1. 基础连通性测试")

        # 后端健康检查
        try:
            r = await client.get("http://localhost:8000/health")
            test("后端健康检查", r.status_code == 200, f"status={r.status_code}")
        except Exception as e:
            test("后端健康检查", False, str(e))
            print("  ⚠️ 后端未启动，终止测试")
            return

        # 后端API测试端点
        try:
            r = await client.get(f"{BASE_URL}/test")
            test("后端API测试端点", r.status_code == 200, f"status={r.status_code}")
        except Exception as e:
            test("后端API测试端点", False, str(e))

        # 前端连通性
        try:
            r = await client.get(FRONTEND_URL, follow_redirects=True)
            test("前端服务连通性", r.status_code == 200, f"status={r.status_code}")
        except Exception as e:
            test("前端服务连通性", False, str(e))

        # CORS 预检
        try:
            r = await client.options(
                f"{BASE_URL}/test",
                headers={
                    "Origin": "http://localhost:5173",
                    "Access-Control-Request-Method": "GET",
                }
            )
            test("CORS预检请求", r.status_code == 200, f"status={r.status_code}")
        except Exception as e:
            test("CORS预检请求", False, str(e))

        # ========== 2. 认证流程测试 ==========
        print("\n🔐 2. 认证流程测试")

        # 注册
        timestamp = int(time.time())
        test_email = f"integration_test_{timestamp}@test.com"
        test_password = "TestPass123!"
        test_nickname = f"测试用户{timestamp}"

        register_data = {
            "email": test_email,
            "password": test_password,
            "nickname": test_nickname,
            "school_id": 1,
        }

        r = await client.post(f"{BASE_URL}/auth/register", json=register_data)
        test("用户注册", r.status_code == 200 or r.status_code == 201, f"status={r.status_code}, body={r.text[:200]}")

        tokens = None
        if r.status_code in (200, 201):
            tokens = r.json()
            test("注册返回access_token", "access_token" in tokens, f"keys={list(tokens.keys())}")
            test("注册返回refresh_token", "refresh_token" in tokens, f"keys={list(tokens.keys())}")
        else:
            test("注册返回access_token", False, "注册失败")
            test("注册返回refresh_token", False, "注册失败")

        # 重复注册
        r = await client.post(f"{BASE_URL}/auth/register", json=register_data)
        test("重复注册返回409", r.status_code == 409, f"status={r.status_code}")

        # 登录
        login_data = {"email": test_email, "password": test_password}
        r = await client.post(f"{BASE_URL}/auth/login", json=login_data)
        test("用户登录", r.status_code == 200, f"status={r.status_code}")

        if r.status_code == 200:
            login_tokens = r.json()
            tokens = login_tokens  # 使用登录返回的token
            test("登录返回access_token", "access_token" in login_tokens)
            test("登录返回refresh_token", "refresh_token" in login_tokens)
        else:
            test("登录返回access_token", False, f"登录失败: {r.text[:200]}")
            test("登录返回refresh_token", False)

        # 错误密码登录
        wrong_login = {"email": test_email, "password": "WrongPassword123!"}
        r = await client.post(f"{BASE_URL}/auth/login", json=wrong_login)
        test("错误密码登录返回401", r.status_code == 401, f"status={r.status_code}")

        # 刷新Token
        if tokens and "refresh_token" in tokens:
            r = await client.post(f"{BASE_URL}/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
            test("刷新Token", r.status_code == 200, f"status={r.status_code}")
            if r.status_code == 200:
                new_tokens = r.json()
                tokens = new_tokens  # 更新token
                test("刷新返回新access_token", "access_token" in new_tokens)
            else:
                test("刷新返回新access_token", False, f"body={r.text[:200]}")
        else:
            test("刷新Token", False, "无refresh_token")

        # 无效refresh_token
        r = await client.post(f"{BASE_URL}/auth/refresh", json={"refresh_token": "invalid_token"})
        test("无效refresh_token返回401", r.status_code == 401, f"status={r.status_code}")

        # 登出
        r = await client.post(f"{BASE_URL}/auth/logout")
        test("登出", r.status_code == 200, f"status={r.status_code}")

        # ========== 3. 用户接口测试 ==========
        print("\n👤 3. 用户接口测试")

        auth_headers = {"Authorization": f"Bearer {tokens['access_token']}"} if tokens else {}

        # 获取当前用户信息
        r = await client.get(f"{BASE_URL}/users/me", headers=auth_headers)
        test("获取当前用户信息", r.status_code == 200, f"status={r.status_code}")
        if r.status_code == 200:
            user_data = r.json()
            test("用户信息包含email", "email" in user_data, f"keys={list(user_data.keys())}")
            test("用户信息包含nickname", "nickname" in user_data)
            test("用户email匹配", user_data.get("email") == test_email)
        else:
            test("用户信息包含email", False, f"获取失败: {r.text[:200]}")

        # 未认证访问
        r = await client.get(f"{BASE_URL}/users/me")
        test("未认证访问返回401", r.status_code == 401, f"status={r.status_code}")

        # 更新用户信息
        r = await client.put(f"{BASE_URL}/users/me", headers=auth_headers, json={"nickname": "更新昵称", "bio": "测试简介"})
        test("更新用户信息", r.status_code == 200, f"status={r.status_code}")
        if r.status_code == 200:
            updated = r.json()
            test("昵称已更新", updated.get("nickname") == "更新昵称")
            test("简介已更新", updated.get("bio") == "测试简介")
        else:
            test("昵称已更新", False, f"更新失败: {r.text[:200]}")

        # 获取我的帖子
        r = await client.get(f"{BASE_URL}/users/me/posts", headers=auth_headers)
        test("获取我的帖子", r.status_code == 200, f"status={r.status_code}")

        # 获取我的收藏
        r = await client.get(f"{BASE_URL}/users/me/favorites", headers=auth_headers)
        test("获取我的收藏", r.status_code == 200, f"status={r.status_code}")

        # ========== 4. 分类和地点测试 ==========
        print("\n📂 4. 分类和地点测试")

        # 获取分类列表
        r = await client.get(f"{BASE_URL}/categories")
        test("获取分类列表", r.status_code == 200, f"status={r.status_code}")
        categories = []
        if r.status_code == 200:
            categories = r.json()
            test("分类列表非空", len(categories) > 0, f"count={len(categories)}")
            if categories:
                test("分类包含id", "id" in categories[0])
                test("分类包含name", "name" in categories[0])
                test("分类包含code", "code" in categories[0])
        else:
            test("分类列表非空", False)

        # 获取地点列表
        r = await client.get(f"{BASE_URL}/locations")
        test("获取地点列表", r.status_code == 200, f"status={r.status_code}")

        # 创建地点
        location_data = {
            "name": f"测试地点{timestamp}",
            "latitude": 39.9042,
            "longitude": 116.4074,
            "school_id": 1,
            "building": "测试楼",
            "floor": "1F",
        }
        r = await client.post(f"{BASE_URL}/locations", headers=auth_headers, json=location_data)
        test("创建地点", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
        location_id = None
        if r.status_code == 200:
            loc = r.json()
            location_id = loc.get("id")
            test("地点包含id", location_id is not None)

        # ========== 5. 帖子CRUD测试 ==========
        print("\n📝 5. 帖子CRUD测试")

        category_id = categories[0]["id"] if categories else 1

        # 创建帖子
        post_data = {
            "title": f"集成测试帖子{timestamp}",
            "content": "这是一个集成测试帖子的内容，用于验证前后端联调。",
            "category_id": category_id,
            "is_anonymous": False,
            "tags": ["测试", "集成"],
        }
        if location_id:
            post_data["location_id"] = location_id

        r = await client.post(f"{BASE_URL}/posts", headers=auth_headers, json=post_data)
        test("创建帖子", r.status_code == 201, f"status={r.status_code}, body={r.text[:200]}")
        post_id = None
        if r.status_code == 201:
            post = r.json()
            post_id = post.get("id")
            test("帖子包含id", post_id is not None)
            test("帖子标题匹配", post.get("title") == post_data["title"])
            test("帖子包含标签", "tags" in post)
        else:
            test("帖子包含id", False, "创建失败")

        # 获取帖子列表
        r = await client.get(f"{BASE_URL}/posts")
        test("获取帖子列表", r.status_code == 200, f"status={r.status_code}")
        if r.status_code == 200:
            data = r.json()
            test("帖子列表包含items", "items" in data)
            test("帖子列表包含分页信息", "total" in data and "page" in data)

        # 获取帖子详情
        if post_id:
            r = await client.get(f"{BASE_URL}/posts/{post_id}", headers=auth_headers)
            test("获取帖子详情", r.status_code == 200, f"status={r.status_code}")
            if r.status_code == 200:
                detail = r.json()
                test("详情包含is_liked", "is_liked" in detail)
                test("详情包含is_favorited", "is_favorited" in detail)
        else:
            test("获取帖子详情", False, "无post_id")

        # 更新帖子
        if post_id:
            update_data = {
                "title": f"更新后的帖子标题{timestamp}",
                "content": "更新后的内容，至少十个字符",
                "tags": ["更新", "测试"],
            }
            r = await client.put(f"{BASE_URL}/posts/{post_id}", headers=auth_headers, json=update_data)
            test("更新帖子", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
            if r.status_code == 200:
                updated = r.json()
                test("标题已更新", updated.get("title") == update_data["title"])
        else:
            test("更新帖子", False, "无post_id")

        # 帖子排序和筛选
        r = await client.get(f"{BASE_URL}/posts?sort=latest&page=1&page_size=5")
        test("帖子列表-最新排序", r.status_code == 200)

        r = await client.get(f"{BASE_URL}/posts?sort=hottest")
        test("帖子列表-最热排序", r.status_code == 200)

        if categories:
            r = await client.get(f"{BASE_URL}/posts?category_id={category_id}")
            test("帖子列表-分类筛选", r.status_code == 200)

        # ========== 6. 互动功能测试 ==========
        print("\n💖 6. 互动功能测试")

        if post_id:
            # 点赞
            r = await client.post(f"{BASE_URL}/posts/{post_id}/like", headers=auth_headers)
            test("点赞帖子", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
            if r.status_code == 200:
                like_data = r.json()
                test("点赞返回is_liked=true", like_data.get("is_liked") == True)

            # 取消点赞
            r = await client.post(f"{BASE_URL}/posts/{post_id}/like", headers=auth_headers)
            test("取消点赞", r.status_code == 200)
            if r.status_code == 200:
                like_data = r.json()
                test("取消点赞后is_liked=false", like_data.get("is_liked") == False)

            # 收藏
            r = await client.post(f"{BASE_URL}/posts/{post_id}/favorite", headers=auth_headers)
            test("收藏帖子", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
            if r.status_code == 200:
                fav_data = r.json()
                test("收藏返回is_favorited=true", fav_data.get("is_favorited") == True)

            # 取消收藏
            r = await client.post(f"{BASE_URL}/posts/{post_id}/favorite", headers=auth_headers)
            test("取消收藏", r.status_code == 200)
            if r.status_code == 200:
                fav_data = r.json()
                test("取消收藏后is_favorited=false", fav_data.get("is_favorited") == False)

            # 有效性确认
            r = await client.post(
                f"{BASE_URL}/posts/{post_id}/validate",
                headers=auth_headers,
                json={"validation_type": "valid", "comment": "仍然有效"}
            )
            test("有效性确认", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")

            # 举报
            r = await client.post(
                f"{BASE_URL}/posts/{post_id}/report",
                headers=auth_headers,
                json={"report_type": "spam", "description": "测试举报"}
            )
            test("举报帖子", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")

            # 重复举报
            r = await client.post(
                f"{BASE_URL}/posts/{post_id}/report",
                headers=auth_headers,
                json={"report_type": "spam", "description": "重复举报"}
            )
            test("重复举报返回400", r.status_code == 400, f"status={r.status_code}")
        else:
            test("点赞帖子", False, "无post_id")
            test("收藏帖子", False, "无post_id")

        # ========== 7. 评论功能测试 ==========
        print("\n💬 7. 评论功能测试")

        comment_id = None
        if post_id:
            # 创建评论
            r = await client.post(
                f"{BASE_URL}/posts/{post_id}/comments",
                headers=auth_headers,
                json={"content": "这是一条测试评论"}
            )
            test("创建评论", r.status_code == 201, f"status={r.status_code}, body={r.text[:200]}")
            if r.status_code == 201:
                comment = r.json()
                comment_id = comment.get("id")
                test("评论包含id", comment_id is not None)

            # 回复评论
            if comment_id:
                r = await client.post(
                    f"{BASE_URL}/posts/{post_id}/comments",
                    headers=auth_headers,
                    json={"content": "这是一条回复", "parent_id": comment_id}
                )
                test("回复评论", r.status_code == 201, f"status={r.status_code}, body={r.text[:200]}")

            # 获取评论列表
            try:
                r = await client.get(f"{BASE_URL}/posts/{post_id}/comments", timeout=10.0)
                test("获取评论列表", r.status_code == 200, f"status={r.status_code}, body={r.text[:200] if r.status_code != 200 else ''}")
                if r.status_code == 200:
                    comments_data = r.json()
                    test("评论列表包含items", "items" in comments_data)
            except Exception as e:
                test("获取评论列表", False, f"请求异常: {str(e)[:100]}")

            # 删除评论
            if comment_id:
                try:
                    r = await client.delete(f"{BASE_URL}/comments/{comment_id}", headers=auth_headers, timeout=10.0)
                    test("删除评论", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
                except Exception as e:
                    test("删除评论", False, f"请求异常: {str(e)[:100]}")
        else:
            test("创建评论", False, "无post_id")

        # ========== 8. 搜索功能测试 ==========
        print("\n🔍 8. 搜索功能测试")

        r = await client.get(f"{BASE_URL}/search?keyword=测试")
        test("关键词搜索", r.status_code == 200, f"status={r.status_code}")

        r = await client.get(f"{BASE_URL}/search?keyword=测试&sort_by=like_count&sort_order=desc")
        test("搜索-排序", r.status_code == 200)

        if categories:
            r = await client.get(f"{BASE_URL}/search?category_id={category_id}")
            test("搜索-分类筛选", r.status_code == 200)

        r = await client.get(f"{BASE_URL}/search?page=1&page_size=5")
        test("搜索-分页", r.status_code == 200)

        # ========== 9. 地图功能测试 ==========
        print("\n🗺️ 9. 地图功能测试")

        r = await client.get(f"{BASE_URL}/map/markers?north=41.0&south=39.0&east=117.0&west=116.0")
        test("获取地图标记", r.status_code == 200, f"status={r.status_code}")

        if categories:
            r = await client.get(f"{BASE_URL}/map/markers?north=41.0&south=39.0&east=117.0&west=116.0&category_id={category_id}")
            test("地图标记-分类筛选", r.status_code == 200)

        # ========== 10. 通知功能测试 ==========
        print("\n🔔 10. 通知功能测试")

        r = await client.get(f"{BASE_URL}/notifications", headers=auth_headers)
        test("获取通知列表", r.status_code == 200, f"status={r.status_code}")

        r = await client.get(f"{BASE_URL}/notifications?type=like", headers=auth_headers)
        test("通知-按类型筛选", r.status_code == 200)

        r = await client.put(f"{BASE_URL}/notifications/read-all", headers=auth_headers)
        test("标记所有通知已读", r.status_code == 200, f"status={r.status_code}")

        # ========== 11. 管理员接口测试 ==========
        print("\n👑 11. 管理员接口测试")

        # 普通用户访问管理接口
        r = await client.get(f"{BASE_URL}/admin/posts/pending", headers=auth_headers)
        test("普通用户访问管理接口返回403", r.status_code == 403, f"status={r.status_code}")

        # ========== 12. 上传接口测试 ==========
        print("\n📤 12. 上传接口测试")

        # 未认证上传
        r = await client.post(f"{BASE_URL}/upload/image", files={"file": ("test.jpg", b"fake", "image/jpeg")})
        test("未认证上传返回401", r.status_code == 401, f"status={r.status_code}")

        # 认证上传 - 有效图片
        from PIL import Image
        from io import BytesIO
        img = Image.new("RGB", (100, 100), color="red")
        buf = BytesIO()
        img.save(buf, format="JPEG")
        buf.seek(0)

        r = await client.post(
            f"{BASE_URL}/upload/image",
            headers=auth_headers,
            files={"file": ("test.jpg", buf, "image/jpeg")}
        )
        test("上传有效图片", r.status_code == 200, f"status={r.status_code}, body={r.text[:200]}")
        if r.status_code == 200:
            upload_data = r.json()
            test("上传返回url", "url" in upload_data)
            test("上传返回filename", "filename" in upload_data)
        else:
            test("上传返回url", False)

        # 上传无效格式
        r = await client.post(
            f"{BASE_URL}/upload/image",
            headers=auth_headers,
            files={"file": ("test.txt", b"not an image", "text/plain")}
        )
        test("上传无效格式返回400", r.status_code == 400, f"status={r.status_code}")

        # ========== 13. 前端页面测试 ==========
        print("\n🌐 13. 前端页面测试")

        # 首页
        r = await client.get(FRONTEND_URL, follow_redirects=True)
        test("前端首页加载", r.status_code == 200, f"status={r.status_code}")
        if r.status_code == 200:
            test("首页包含React根节点", "root" in r.text, "未找到root节点")

        # 登录页
        r = await client.get(f"{FRONTEND_URL}/login", follow_redirects=True)
        test("登录页加载", r.status_code == 200, f"status={r.status_code}")

        # 注册页
        r = await client.get(f"{FRONTEND_URL}/register", follow_redirects=True)
        test("注册页加载", r.status_code == 200, f"status={r.status_code}")

        # ========== 14. 错误处理测试 ==========
        print("\n⚠️ 14. 错误处理测试")

        # 404 - 不存在的帖子
        r = await client.get(f"{BASE_URL}/posts/999999")
        test("不存在的帖子返回404", r.status_code == 404, f"status={r.status_code}")

        # 422 - 验证错误
        r = await client.post(f"{BASE_URL}/auth/register", json={"email": "bad", "password": "1"})
        test("验证错误返回422", r.status_code == 422, f"status={r.status_code}")

        # 401 - 无效Token
        r = await client.get(f"{BASE_URL}/users/me", headers={"Authorization": "Bearer invalid_token"})
        test("无效Token返回401", r.status_code == 401, f"status={r.status_code}")

        # ========== 15. 删除帖子测试 ==========
        print("\n🗑️ 15. 删除帖子测试")

        if post_id:
            r = await client.delete(f"{BASE_URL}/posts/{post_id}", headers=auth_headers)
            test("删除帖子", r.status_code == 200, f"status={r.status_code}")

            # 验证已删除
            r = await client.get(f"{BASE_URL}/posts/{post_id}")
            test("已删除帖子返回404", r.status_code == 404, f"status={r.status_code}")
        else:
            test("删除帖子", False, "无post_id")

        # ========== 结果汇总 ==========
        print("\n" + "=" * 60)
        print("📊 测试结果汇总")
        print("=" * 60)
        total = results["passed"] + results["failed"]
        print(f"  总计: {total} 个测试")
        print(f"  通过: {results['passed']} ✅")
        print(f"  失败: {results['failed']} ❌")
        print(f"  通过率: {results['passed']/total*100:.1f}%" if total > 0 else "  通过率: N/A")

        if results["errors"]:
            print("\n❌ 失败项:")
            for err in results["errors"]:
                print(f"  - {err}")

        print("\n" + "=" * 60)

        return results["failed"] == 0


if __name__ == "__main__":
    success = asyncio.run(run_tests())
    sys.exit(0 if success else 1)
