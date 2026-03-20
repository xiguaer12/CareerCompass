package com.careerplanner.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.careerplanner.entity.ContentInfo;
import com.careerplanner.mapper.ContentInfoMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContentService {

    private final ContentInfoMapper contentInfoMapper;

    public ContentService(ContentInfoMapper contentInfoMapper) {
        this.contentInfoMapper = contentInfoMapper;
    }

    public List<ContentInfo> listByTrack(String track) {
        return contentInfoMapper.selectList(new LambdaQueryWrapper<ContentInfo>()
                .eq(ContentInfo::getTrack, track)
                .orderByDesc(ContentInfo::getPublishedAt));
    }

    public ContentInfo getById(Long id) {
        return contentInfoMapper.selectById(id);
    }

    public List<ContentInfo> featured() {
        return contentInfoMapper.selectList(new LambdaQueryWrapper<ContentInfo>()
                .orderByDesc(ContentInfo::getPublishedAt)
                .last("limit 3"));
    }
}

