package com.careerplanner.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.careerplanner.entity.AuthSession;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AuthSessionMapper extends BaseMapper<AuthSession> {
}
