package com.housing.java_api.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class DocsController {

    @GetMapping({"/", "/swagger"})
    public String swaggerUi() {
        return "redirect:/swagger-ui.html";
    }
}
