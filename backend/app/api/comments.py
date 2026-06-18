from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload, joinedload
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.dependencies import get_current_user
from app.models.comment import Comment
from app.models.post import Post
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse
from app.schemas.post import UserBrief
from app.schemas.common import PaginatedResponse
from app.core.exceptions import NotFoundException, ForbiddenException, BadRequestException

router = APIRouter(tags=["评论"])


@router.get("/posts/{post_id}/comments", response_model=PaginatedResponse[CommentResponse], summary="获取评论列表")
async def get_post_comments(
    post_id: int,
    page: int = Query(default=1, ge=1, description="页码"),
    page_size: int = Query(default=20, ge=1, le=100, description="每页数量"),
    db: AsyncSession = Depends(get_db),
):
    """获取评论列表，支持分页，包含子评论"""
    # 验证信息存在
    post_result = await db.execute(select(Post).where(Post.id == post_id, Post.is_deleted == False))
    post = post_result.scalar_one_or_none()
    if post is None:
        raise NotFoundException(detail="信息不存在")

    # 查询顶级评论（parent_id 为空的评论）
    query = select(Comment).where(
        Comment.post_id == post_id,
        Comment.parent_id.is_(None),
        Comment.is_deleted == False,
    )
    query = query.order_by(Comment.created_at.asc())

    # 计算总数
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # 分页
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    # 预加载关联数据：评论者、被回复者、子评论（包含子评论的评论者）
    query = query.options(
        joinedload(Comment.user),
        joinedload(Comment.reply_to_user),
        selectinload(Comment.replies).options(
            joinedload(Comment.user),
            joinedload(Comment.reply_to_user),
        ),
    )

    result = await db.execute(query)
    comments = result.unique().scalars().all()

    # 转换为响应格式（手动构建避免Pydantic递归验证触发懒加载）
    items = []
    for comment in comments:
        # 构建子评论列表
        child_replies = []
        if comment.replies:
            for reply in comment.replies:
                if reply.is_deleted:
                    continue
                child_replies.append(CommentResponse(
                    id=reply.id,
                    post_id=reply.post_id,
                    user_id=reply.user_id,
                    parent_id=reply.parent_id,
                    reply_to_user_id=reply.reply_to_user_id,
                    content=reply.content,
                    like_count=reply.like_count,
                    status=reply.status,
                    created_at=reply.created_at,
                    updated_at=reply.updated_at,
                    user=UserBrief.model_validate(reply.user) if reply.user else None,
                    reply_to_user=UserBrief.model_validate(reply.reply_to_user) if reply.reply_to_user else None,
                    replies=[],  # 只支持一级嵌套
                    reply_count=0,
                ))

        comment_data = CommentResponse(
            id=comment.id,
            post_id=comment.post_id,
            user_id=comment.user_id,
            parent_id=comment.parent_id,
            reply_to_user_id=comment.reply_to_user_id,
            content=comment.content,
            like_count=comment.like_count,
            status=comment.status,
            created_at=comment.created_at,
            updated_at=comment.updated_at,
            user=UserBrief.model_validate(comment.user) if comment.user else None,
            reply_to_user=UserBrief.model_validate(comment.reply_to_user) if comment.reply_to_user else None,
            replies=child_replies if child_replies else None,
            reply_count=len(child_replies),
        )
        items.append(comment_data)

    return PaginatedResponse.create(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
    )


@router.post("/posts/{post_id}/comments", response_model=CommentResponse, status_code=201, summary="创建评论")
async def create_comment(
    post_id: int,
    comment_data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """创建评论，需要认证，支持回复"""
    # 验证信息存在
    post_result = await db.execute(select(Post).where(Post.id == post_id, Post.is_deleted == False))
    post = post_result.scalar_one_or_none()
    if post is None:
        raise NotFoundException(detail="信息不存在")

    # 如果是回复，验证父评论存在
    parent_comment = None
    if comment_data.parent_id is not None:
        parent_result = await db.execute(
            select(Comment).where(
                Comment.id == comment_data.parent_id,
                Comment.post_id == post_id,
                Comment.is_deleted == False,
            )
        )
        parent_comment = parent_result.scalar_one_or_none()
        if parent_comment is None:
            raise NotFoundException(detail="父评论不存在")

    # 创建评论
    comment = Comment(
        post_id=post_id,
        user_id=current_user.id,
        parent_id=comment_data.parent_id,
        reply_to_user_id=comment_data.reply_to_user_id,
        content=comment_data.content,
        status="approved",  # 评论直接通过审核
    )
    db.add(comment)
    await db.flush()

    # 更新信息的评论计数
    post.comment_count += 1

    await db.commit()

    # 重新查询以获取关联数据
    query = select(Comment).where(Comment.id == comment.id)
    query = query.options(
        joinedload(Comment.user),
        joinedload(Comment.reply_to_user),
        selectinload(Comment.replies).options(
            joinedload(Comment.user),
            joinedload(Comment.reply_to_user),
        ),
    )
    result = await db.execute(query)
    comment = result.unique().scalar_one()

    comment_data = CommentResponse.model_validate(comment)
    comment_data.replies = []
    return comment_data


@router.delete("/comments/{comment_id}", summary="删除评论")
async def delete_comment(
    comment_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """删除评论（软删除），需要认证，验证所有权"""
    # 查询评论
    query = select(Comment).where(Comment.id == comment_id, Comment.is_deleted == False)
    result = await db.execute(query)
    comment = result.scalar_one_or_none()

    if comment is None:
        raise NotFoundException(detail="评论不存在")

    # 验证所有权
    if comment.user_id != current_user.id:
        raise ForbiddenException(detail="没有权限删除此评论")

    # 软删除
    comment.is_deleted = True
    comment.deleted_at = datetime.now()

    # 更新信息的评论计数
    post_result = await db.execute(select(Post).where(Post.id == comment.post_id))
    post = post_result.scalar_one_or_none()
    if post:
        post.comment_count = max(0, post.comment_count - 1)

    await db.commit()

    return {"message": "删除成功"}
