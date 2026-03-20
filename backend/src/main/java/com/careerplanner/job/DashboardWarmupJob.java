package com.careerplanner.job;

import com.careerplanner.service.impl.StatsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class DashboardWarmupJob {

    private static final Logger LOGGER = LoggerFactory.getLogger(DashboardWarmupJob.class);
    private final StatsService statsService;

    public DashboardWarmupJob(StatsService statsService) {
        this.statsService = statsService;
    }

    @Scheduled(cron = "0 0 3 * * ?")
    public void refreshOverviewSnapshot() {
        LOGGER.info("dashboard snapshot heartbeat: {}", statsService.getOverview().get("headline"));
    }
}

