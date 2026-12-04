// Generated from data/*.json by scripts/build-catalog-bundle.js. Do not edit.
(function(root) {
  const catalog = {
  "providers": {
    "schemaVersion": 1,
    "providers": [
      {
        "id": "12api",
        "name": "12API",
        "defaultEndpointId": "cdn",
        "defaultPriceGroupId": "default",
        "endpoints": [
          {
            "id": "cdn",
            "name": "CDN 线路",
            "origin": "https://cdn.12ai.org",
            "recommended": true,
            "note": "文本及生图任务优先推荐"
          },
          {
            "id": "main",
            "name": "主线路",
            "origin": "https://new.12ai.org",
            "recommended": false,
            "note": "默认主站地址，可能遇到 Cloudflare 超时"
          },
          {
            "id": "direct",
            "name": "直连线路",
            "origin": "https://api.12ai.org",
            "recommended": false,
            "note": "直连无超时优化线路"
          }
        ],
        "modelMappings": [
          {
            "modelId": "gpt-image-2.6-flare",
            "requestModel": "gpt-image-2.6-flare",
            "adapter": "openai-images",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gpt-image-2.6-sunburst",
            "requestModel": "gpt-image-2.6-sunburst",
            "adapter": "openai-images",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gpt-image-2.5-flare",
            "requestModel": "gpt-image-2.5-flare",
            "adapter": "openai-images",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gpt-image-2.5-sunburst",
            "requestModel": "gpt-image-2.5-sunburst",
            "adapter": "openai-images",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gpt-image-2",
            "requestModel": "gpt-image-2",
            "adapter": "openai-images",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gemini-nano-banana-2.1",
            "requestModel": "gemini-nano-banana-2.1",
            "adapter": "gemini-native"
          },
          {
            "modelId": "gemini-3.1-flash-lite-image",
            "requestModel": "gemini-3.1-flash-lite-image",
            "adapter": "gemini-native"
          },
          {
            "modelId": "gemini-2.5-flash-image",
            "requestModel": "gemini-2.5-flash-image",
            "adapter": "gemini-native"
          },
          {
            "modelId": "gemini-3-pro-image",
            "requestModel": "gemini-3-pro-image",
            "adapter": "gemini-native"
          },
          {
            "modelId": "gemini-3-pro-image-preview",
            "requestModel": "gemini-3-pro-image-preview",
            "adapter": "gemini-native"
          },
          {
            "modelId": "gemini-3.1-flash-image",
            "requestModel": "gemini-3.1-flash-image",
            "adapter": "gemini-native",
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "gemini-3.1-flash-image-preview",
            "requestModel": "gemini-3.1-flash-image-preview",
            "adapter": "gemini-native",
            "requestTimeoutMs": 600000
          }
        ],
        "quotaErrors": {
          "statusCodes": [
            402
          ],
          "messagePatterns": [
            "余额不足",
            "额度不足",
            "insufficient quota",
            "insufficient balance"
          ]
        }
      },
      {
        "id": "volcengine-ark",
        "name": "火山方舟 Ark",
        "defaultEndpointId": "beijing",
        "defaultPriceGroupId": "default",
        "endpoints": [
          {
            "id": "beijing",
            "name": "北京线路",
            "origin": "https://ark.cn-beijing.volces.com",
            "recommended": true,
            "note": "火山方舟北京地域推理入口"
          }
        ],
        "modelMappings": [
          {
            "modelId": "doubao-seedream-4-5-251128",
            "requestModel": "doubao-seedream-4-5-251128",
            "adapter": "ark-images",
            "supportsSequentialImageGeneration": true
          },
          {
            "modelId": "doubao-seedream-5-0-260128",
            "requestModel": "doubao-seedream-5-0-260128",
            "adapter": "ark-images",
            "supportsSequentialImageGeneration": true
          },
          {
            "modelId": "doubao-seedream-5-0-pro-260628",
            "requestModel": "doubao-seedream-5-0-pro-260628",
            "adapter": "ark-images",
            "supportsSequentialImageGeneration": false,
            "requestTimeoutMs": 600000
          },
          {
            "modelId": "doubao-seedream-5-5-261028",
            "requestModel": "doubao-seedream-5-5-261028",
            "adapter": "ark-images",
            "supportsSequentialImageGeneration": false,
            "supportsOutputFormat": true,
            "supportsBackground": true,
            "requestTimeoutMs": 600000
          }
        ],
        "quotaErrors": {
          "statusCodes": [
            402
          ],
          "messagePatterns": [
            "余额不足",
            "账户欠费",
            "account overdue",
            "insufficient balance"
          ]
        }
      }
    ]
  },
  "models": {
    "schemaVersion": 1,
    "models": [
      {
        "id": "gpt-image-2.6-flare",
        "displayName": "GPT Image 2.6 Flare",
        "vendor": "OpenAI",
        "releaseDate": null,
        "description": "GPT Image 2.6 Flare 图片生成模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": true
        },
        "options": {
          "sizes": [
            "auto",
            "custom",
            "1024x1024",
            "1536x1024",
            "1024x1536"
          ],
          "supportsCustomSize": true,
          "qualities": [
            "auto",
            "low",
            "medium",
            "high",
            "xhigh",
            "max"
          ],
          "formats": [
            "png",
            "jpeg",
            "webp",
            "svg",
            "gif"
          ],
          "formatPriceGroups": {
            "svg": [
              "default"
            ],
            "gif": [
              "default"
            ]
          },
          "editUnsupportedFormats": [
            "svg"
          ],
          "complexities": [
            "low",
            "medium",
            "high"
          ],
          "supportsMarkup": true,
          "supportsMask": true,
          "frameCounts": [
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11,
            12,
            13,
            14,
            15,
            16
          ],
          "frameCountDefault": 9,
          "frameDurationMs": {
            "min": 20,
            "max": 2000,
            "step": 10,
            "default": 200
          },
          "backgrounds": [
            "auto",
            "opaque",
            "transparent"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 16,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 25
        }
      },
      {
        "id": "gpt-image-2.6-sunburst",
        "displayName": "GPT Image 2.6 Sunburst",
        "vendor": "OpenAI",
        "releaseDate": null,
        "description": "GPT Image 2.6 Sunburst 图片生成模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": true
        },
        "options": {
          "sizes": [
            "auto",
            "custom",
            "1024x1024",
            "1536x1024",
            "1024x1536"
          ],
          "supportsCustomSize": true,
          "qualities": [
            "auto",
            "low",
            "medium",
            "high",
            "xhigh",
            "max"
          ],
          "formats": [
            "png",
            "jpeg",
            "webp",
            "svg",
            "gif"
          ],
          "formatPriceGroups": {
            "svg": [
              "default"
            ],
            "gif": [
              "default"
            ]
          },
          "editUnsupportedFormats": [
            "svg"
          ],
          "complexities": [
            "low",
            "medium",
            "high"
          ],
          "supportsMarkup": true,
          "supportsMask": true,
          "frameCounts": [
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
            11,
            12,
            13,
            14,
            15,
            16
          ],
          "frameCountDefault": 9,
          "frameDurationMs": {
            "min": 20,
            "max": 2000,
            "step": 10,
            "default": 200
          },
          "backgrounds": [
            "auto",
            "opaque",
            "transparent"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 16,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 25
        }
      },
      {
        "id": "gpt-image-2.5-flare",
        "displayName": "GPT Image 2.5 Flare",
        "vendor": "OpenAI",
        "releaseDate": "2026-09-08",
        "description": "速度优先的小模型，适合日常高频出图和精确编辑。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": true
        },
        "options": {
          "sizes": [
            "auto",
            "custom",
            "1024x1024",
            "1536x1024",
            "1024x1536"
          ],
          "supportsCustomSize": true,
          "qualities": [
            "auto",
            "low",
            "medium",
            "high",
            "xhigh",
            "max"
          ],
          "formats": [
            "png",
            "jpeg",
            "webp"
          ],
          "supportsMarkup": true,
          "supportsMask": true,
          "backgrounds": [
            "auto",
            "opaque",
            "transparent"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 16,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 25
        }
      },
      {
        "id": "gpt-image-2.5-sunburst",
        "displayName": "GPT Image 2.5 Sunburst",
        "vendor": "OpenAI",
        "releaseDate": "2026-09-08",
        "description": "质量优先的基础模型，适合商业海报与精细产品图。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": true
        },
        "options": {
          "sizes": [
            "auto",
            "custom",
            "1024x1024",
            "1536x1024",
            "1024x1536"
          ],
          "supportsCustomSize": true,
          "qualities": [
            "auto",
            "low",
            "medium",
            "high",
            "xhigh",
            "max"
          ],
          "formats": [
            "png",
            "jpeg",
            "webp"
          ],
          "supportsMarkup": true,
          "supportsMask": true,
          "backgrounds": [
            "auto",
            "opaque",
            "transparent"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 16,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 25
        }
      },
      {
        "id": "gpt-image-2",
        "displayName": "GPT Image 2",
        "vendor": "OpenAI",
        "releaseDate": null,
        "description": "高质量图片生成与编辑模型，支持自定义尺寸和多图输出。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "custom",
            "1024x1024",
            "1536x1024",
            "1024x1536"
          ],
          "supportsCustomSize": true,
          "qualities": [
            "auto",
            "low",
            "medium",
            "high"
          ],
          "formats": [
            "png",
            "jpeg",
            "webp"
          ],
          "supportsMask": true,
          "backgrounds": [
            "auto",
            "opaque"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 16,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 25
        }
      },
      {
        "id": "gemini-nano-banana-2.1",
        "displayName": "Gemini Nano Banana 2.1",
        "vendor": "Google",
        "releaseDate": null,
        "description": "Nano Banana 2.1 图片生成模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "512px",
            "1K",
            "2K",
            "4K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-3.1-flash-lite-image",
        "displayName": "Gemini 3.1 Flash Lite Image",
        "vendor": "Google",
        "releaseDate": "2026-06-30",
        "description": "低延迟、低成本的图片生成与编辑模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "1K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-2.5-flash-image",
        "displayName": "Gemini 2.5 Flash Image",
        "vendor": "Google",
        "releaseDate": null,
        "description": "Nano Banana 图片生成与多轮编辑模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 3,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-3-pro-image",
        "displayName": "Gemini 3 Pro Image",
        "vendor": "Google",
        "releaseDate": null,
        "description": "复杂指令、文字渲染和专业素材生成模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9",
            "1:4",
            "4:1",
            "1:8",
            "8:1"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "1K",
            "2K",
            "4K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-3-pro-image-preview",
        "displayName": "Gemini 3 Pro Image Preview",
        "vendor": "Google",
        "releaseDate": null,
        "description": "Gemini 3 Pro Image 预览模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9",
            "1:4",
            "4:1",
            "1:8",
            "8:1"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "1K",
            "2K",
            "4K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-3.1-flash-image",
        "displayName": "Gemini 3.1 Flash Image",
        "vendor": "Google",
        "releaseDate": null,
        "description": "速度和效率优先的 Nano Banana 2 稳定模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "512px",
            "1K",
            "2K",
            "4K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "gemini-3.1-flash-image-preview",
        "displayName": "Gemini 3.1 Flash Image Preview",
        "vendor": "Google",
        "releaseDate": null,
        "description": "速度和效率优先的 Nano Banana 2 预览模型。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "1:1",
            "3:2",
            "2:3",
            "4:3",
            "3:4",
            "4:5",
            "5:4",
            "9:16",
            "16:9",
            "21:9"
          ],
          "qualities": [],
          "formats": [],
          "backgrounds": [],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [
            "auto",
            "512px",
            "1K",
            "2K",
            "4K"
          ],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 14,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 20
        }
      },
      {
        "id": "doubao-seedream-4-5-251128",
        "displayName": "Doubao Seedream 4.5",
        "vendor": "ByteDance",
        "releaseDate": "2025-11-28",
        "description": "多图稳定融合、编辑一致性和 4K 输出。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "2K",
            "4K"
          ],
          "qualities": [
            "auto"
          ],
          "formats": [
            "png",
            "jpeg"
          ],
          "backgrounds": [
            "auto"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 10,
          "editTypes": [
            "image/png",
            "image/jpeg"
          ],
          "editMaxSizeMb": 10
        }
      },
      {
        "id": "doubao-seedream-5-0-260128",
        "displayName": "Doubao Seedream 5.0 Lite",
        "vendor": "ByteDance",
        "releaseDate": "2026-01-28",
        "description": "可控创作、实时检索和一致性保持。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "2K",
            "4K"
          ],
          "qualities": [
            "auto"
          ],
          "formats": [
            "png",
            "jpeg"
          ],
          "backgrounds": [
            "auto"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "limits": {
          "editMaxImages": 10,
          "editTypes": [
            "image/png",
            "image/jpeg"
          ],
          "editMaxSizeMb": 10
        }
      },
      {
        "id": "doubao-seedream-5-0-pro-260628",
        "displayName": "Doubao Seedream 5.0 Pro",
        "vendor": "ByteDance",
        "releaseDate": "2026-06-28",
        "description": "精准图片编辑和图层级控制。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": false
        },
        "options": {
          "sizes": [
            "auto",
            "2K",
            "4K"
          ],
          "qualities": [
            "auto"
          ],
          "formats": [
            "png",
            "jpeg"
          ],
          "backgrounds": [
            "auto"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1"
          ]
        },
        "limits": {
          "editMaxImages": 10,
          "editTypes": [
            "image/png",
            "image/jpeg"
          ],
          "editMaxSizeMb": 10
        }
      },
      {
        "id": "doubao-seedream-5-5-261028",
        "displayName": "Doubao Seedream 5.5",
        "vendor": "ByteDance",
        "releaseDate": "2026-10-28",
        "description": "精准编辑、多图融合、小字与多语言渲染，支持原生透明及半透明背景。",
        "capabilities": {
          "generate": true,
          "edit": true,
          "multiReference": true,
          "transparentBackground": true
        },
        "options": {
          "sizes": [
            "2K",
            "1K",
            "1.5K"
          ],
          "qualities": [],
          "formats": [
            "png",
            "jpeg"
          ],
          "backgrounds": [
            "auto",
            "opaque",
            "transparent"
          ],
          "styles": [
            "auto"
          ],
          "geminiResolutions": [],
          "counts": [
            "1"
          ]
        },
        "limits": {
          "editMaxImages": 10,
          "editTypes": [
            "image/png",
            "image/jpeg",
            "image/webp"
          ],
          "editMaxSizeMb": 30
        }
      }
    ]
  },
  "pricing": {
    "schemaVersion": 1,
    "currency": "CNY",
    "updatedAt": "2026-11-19",
    "sources": [
      {
        "providerId": "12api",
        "source": "12API pricing data supplied by the user",
        "models": [
          {
            "modelId": "gpt-image-2.6-flare",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_token",
                "availabilityPercent": null,
                "inputPerMillion": 3,
                "outputPerMillion": 18
              }
            ]
          },
          {
            "modelId": "gpt-image-2.6-sunburst",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_token",
                "availabilityPercent": null,
                "inputPerMillion": 3,
                "outputPerMillion": 18
              }
            ]
          },
          {
            "modelId": "gpt-image-2.5-flare",
            "groups": [
              {
                "id": "official",
                "name": "纯 Azure 来源分组，官 Key 兜底",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.3,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                }
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.15,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                }
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.225,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                },
                "sourceDisplayPrices": {
                  "xhigh": 0.337
                }
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_token",
                "availabilityPercent": 99,
                "inputPerMillion": 3,
                "outputPerMillion": 18
              }
            ]
          },
          {
            "modelId": "gpt-image-2.5-sunburst",
            "groups": [
              {
                "id": "official",
                "name": "纯 Azure 来源分组，官 Key 兜底",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.3,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                }
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 99.9,
                "basePrice": 0.15,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                }
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.225,
                "qualityMultipliers": {
                  "low": 1,
                  "medium": 1,
                  "high": 1,
                  "xhigh": 1.5,
                  "max": 2
                },
                "sourceDisplayPrices": {
                  "xhigh": 0.337
                }
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_token",
                "availabilityPercent": 99.7,
                "inputPerMillion": 3,
                "outputPerMillion": 18
              }
            ]
          },
          {
            "modelId": "gpt-image-2",
            "groups": [
              {
                "id": "official",
                "name": "纯 Azure 来源分组，官 Key 兜底",
                "billingType": "per_token",
                "availabilityPercent": null,
                "inputPerMillion": 25,
                "outputPerMillion": 150,
                "cachedInputPerMillion": 10
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.15
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_token",
                "availabilityPercent": null,
                "inputPerMillion": 18.75,
                "outputPerMillion": 112.5,
                "cachedInputPerMillion": 7.5
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_token",
                "availabilityPercent": 99.9,
                "inputPerMillion": 3,
                "outputPerMillion": 18
              }
            ]
          },
          {
            "modelId": "gemini-nano-banana-2.1",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.13
              }
            ]
          },
          {
            "modelId": "gemini-3.1-flash-lite-image",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.05
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.03
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.075
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.03
              }
            ]
          },
          {
            "modelId": "gemini-2.5-flash-image",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.06
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 0,
                "basePrice": 0.054
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.09
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 0,
                "basePrice": 0.06
              }
            ]
          },
          {
            "modelId": "gemini-3-pro-image",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.35
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.18
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.75
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.25
              }
            ]
          },
          {
            "modelId": "gemini-3-pro-image-preview",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.35
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 99.7,
                "basePrice": 0.18
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.75
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 99.9,
                "basePrice": 0.25
              }
            ]
          },
          {
            "modelId": "gemini-3.1-flash-image",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.2
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.13
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.39
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 99.8,
                "basePrice": 0.13
              }
            ]
          },
          {
            "modelId": "gemini-3.1-flash-image-preview",
            "groups": [
              {
                "id": "official",
                "name": "纯 GCP 来源分组",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.2
              },
              {
                "id": "discount",
                "name": "特惠-混合分组",
                "billingType": "per_request",
                "availabilityPercent": 99.9,
                "basePrice": 0.13
              },
              {
                "id": "stable",
                "name": "标准-稳定分组",
                "billingType": "per_request",
                "availabilityPercent": null,
                "basePrice": 0.39
              },
              {
                "id": "default",
                "name": "默认（含全模型推荐）",
                "billingType": "per_request",
                "availabilityPercent": 100,
                "basePrice": 0.13
              }
            ]
          }
        ]
      },
      {
        "providerId": "volcengine-ark",
        "source": "Volcengine Ark pricing data supplied by the user",
        "models": [
          {
            "modelId": "doubao-seedream-4-5-251128",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_image",
                "availabilityPercent": null,
                "outputImagePrice": 0.25,
                "referenceImagePrice": 0,
                "freeReferenceImages": 0
              }
            ]
          },
          {
            "modelId": "doubao-seedream-5-0-260128",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_image",
                "availabilityPercent": null,
                "outputImagePrice": 0.22,
                "referenceImagePrice": 0,
                "freeReferenceImages": 0
              }
            ]
          },
          {
            "modelId": "doubao-seedream-5-0-pro-260628",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_image",
                "availabilityPercent": null,
                "outputImagePrice": 0.3,
                "referenceImagePrice": 0.02,
                "freeReferenceImages": 1
              }
            ]
          },
          {
            "modelId": "doubao-seedream-5-5-261028",
            "groups": [
              {
                "id": "default",
                "name": "默认",
                "billingType": "per_image",
                "availabilityPercent": null,
                "outputImagePrice": 0.13,
                "referenceImagePrice": 0.05,
                "freeReferenceImages": 0
              }
            ]
          }
        ]
      }
    ]
  }
};
  if (typeof module === "object" && module.exports) module.exports = catalog;
  else root.ImageLabCatalogData = catalog;
})(globalThis);
