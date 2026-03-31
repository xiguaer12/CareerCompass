package com.careerplanner.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.careerplanner.entity.AppUser;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AppUserMapper extends BaseMapper<AppUser> {
}
