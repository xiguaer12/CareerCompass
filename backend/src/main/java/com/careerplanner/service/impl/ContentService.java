package com.careerplanner.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.careerplanner.dto.ContentCardItem;
import com.careerplanner.entity.ContentInfo;
import com.careerplanner.entity.ContentSource;
import com.careerplanner.mapper.ContentInfoMapper;
import com.careerplanner.mapper.ContentSourceMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ContentService {

    private final ContentInfoMapper contentInfoMapper;
    private final ContentSourceMapper contentSourceMapper;

    public ContentService(ContentInfoMapper contentInfoMapper, ContentSourceMapper contentSourceMapper) {
        this.contentInfoMapper = contentInfoMapper;
        this.contentSourceMapper = contentSourceMapper;
    }

    public List<ContentCardItem> listByTrack(String track) {
        List<ContentInfo> items = contentInfoMapper.selectList(new LambdaQueryWrapper<ContentInfo>()
                .eq(ContentInfo::getTrack, track)
                .orderByDesc(ContentInfo::getPublishedAt));
        return enrich(items);
    }

    public ContentCardItem getById(Long id) {
        ContentInfo item = contentInfoMapper.selectById(id);
        return item == null ? null : enrich(List.of(item)).getFirst();
    }

    public List<ContentCardItem> featured() {
        List<ContentInfo> items = contentInfoMapper.selectList(new LambdaQueryWrapper<ContentInfo>()
                .orderByDesc(ContentInfo::getPublishedAt)
                .last("limit 3"));
        return enrich(items);
    }

    private List<ContentCardItem> enrich(List<ContentInfo> items) {
        Map<Long, ContentSource> sources = contentSourceMapper.selectList(null)
                .stream()
                .collect(Collectors.toMap(ContentSource::getId, Function.identity()));

        return items.stream()
                .map(item -> new ContentCardItem(
                        item.getId(),
                        item.getTrack(),
                        item.getTitle(),
                        item.getSummary(),
                        item.getBody(),
                        item.getSourceId(),
                        item.getSourceId() == null || sources.get(item.getSourceId()) == null
                                ? "官方来源"
                                : sources.get(item.getSourceId()).getName(),
                        item.getPublishedAt()
                ))
                .toList();
    }
}

