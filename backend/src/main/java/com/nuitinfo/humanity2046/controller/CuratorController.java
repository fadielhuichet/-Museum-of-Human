package com.nuitinfo.humanity2046.controller;

import com.nuitinfo.humanity2046.dto.ApiDtos.CuratorAskRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.CuratorAskResponse;
import com.nuitinfo.humanity2046.service.CuratorService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/curator")
public class CuratorController {

    private final CuratorService curatorService;

    public CuratorController(CuratorService curatorService) {
        this.curatorService = curatorService;
    }

    @PostMapping("/ask")
    public CuratorAskResponse ask(@Valid @RequestBody CuratorAskRequest req) {
        return curatorService.answer(req);
    }
}
