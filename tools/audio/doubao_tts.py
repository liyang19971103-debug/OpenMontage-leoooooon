"""Doubao Speech text-to-speech provider tool."""

from __future__ import annotations

import base64
import json
import os
import time
import uuid
from pathlib import Path
from typing import Any
from urllib.parse import quote

from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolStatus,
    ToolTier,
)


class DoubaoTTS(BaseTool):
    name = "doubao_tts"
    version = "0.2.0"
    tier = ToolTier.VOICE
    capability = "tts"
    provider = "doubao"
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.ASYNC
    determinism = Determinism.STOCHASTIC
    runtime = ToolRuntime.API

    dependencies = []
    install_instructions = (
        "For 3.0, set DOUBAO_SPEECH_3_API_KEY and DOUBAO_SPEECH_3_VOICE_ID.\n"
        "For 2.0, set DOUBAO_SPEECH_API_KEY and DOUBAO_SPEECH_VOICE_TYPE.\n"
        "Use the new console API key flow; do not pass app id/access token as the API key."
    )
    fallback = "google_tts"
    fallback_tools = ["google_tts", "elevenlabs_tts", "openai_tts", "piper_tts"]
    agent_skills = ["doubao-tts", "text-to-speech"]

    capabilities = [
        "text_to_speech",
        "voice_selection",
        "multilingual",
        "timestamp_alignment",
    ]
    supports = {
        "voice_cloning": False,
        "multilingual": True,
        "offline": False,
        "native_audio": True,
        "timestamps": True,
        "long_text_async": True,
    }
    best_for = [
        "natural Mandarin narration",
        "Chinese explainer voiceovers with character-level timestamps",
        "long-form narration that needs subtitle alignment",
    ]
    not_good_for = [
        "fully offline production",
        "voice clone matching",
        "real-time interactive speech playback",
    ]

    input_schema = {
        "type": "object",
        "required": ["text"],
        "properties": {
            "text": {"type": "string", "description": "Text to convert to speech"},
            "voice_id": {
                "type": "string",
                "description": "Doubao speaker ID. Defaults to the selected model's configured voice.",
            },
            "model_id": {
                "type": "string",
                "enum": ["seed-tts-2.0", "doubao-seed-tts-3.0"],
                "description": "Defaults to DOUBAO_SPEECH_MODEL_ID or the legacy 2.0 route.",
            },
            "resource_id": {
                "type": "string",
                "description": "Legacy 2.0 resource ID, defaults to seed-tts-2.0 on that route.",
            },
            "format": {
                "type": "string",
                "default": "mp3",
                "enum": ["mp3", "ogg_opus", "pcm"],
            },
            "sample_rate": {
                "type": "integer",
                "default": 24000,
                "enum": [8000, 16000, 22050, 24000, 32000, 44100, 48000],
            },
            "speech_rate": {
                "type": "integer",
                "default": 0,
                "minimum": -50,
                "maximum": 100,
                "description": "Doubao speech rate. 0=normal, 100=2x, -50=0.5x.",
            },
            "language_code": {"type": "string", "description": "3.0 language or dialect code."},
            "instructions": {"type": "string", "description": "Per-section delivery instructions for 3.0."},
            "pitch": {"type": "integer", "minimum": -12, "maximum": 12, "description": "3.0 pitch offset."},
            "enable_timestamp": {
                "type": "boolean",
                "default": True,
                "description": "Return sentence/word timing metadata when supported by the selected endpoint.",
            },
            "disable_markdown_filter": {
                "type": "boolean",
                "default": False,
                "description": "Pass through Doubao markdown filtering behavior. Defaults to API-safe false.",
            },
            "return_usage": {
                "type": "boolean",
                "default": True,
                "description": "Request usage token data from Volcengine when available.",
            },
            "output_path": {"type": "string"},
            "metadata_path": {
                "type": "string",
                "description": "Where to save timing metadata. Defaults next to output_path.",
            },
            "poll_interval_seconds": {
                "type": "number",
                "default": 2.0,
                "minimum": 0.5,
            },
            "timeout_seconds": {
                "type": "integer",
                "default": 300,
                "minimum": 30,
            },
        },
    }

    output_schema = {
        "type": "object",
        "properties": {
            "output": {"type": "string"},
            "metadata_path": {"type": "string"},
            "task_id": {"type": "string"},
            "audio_duration_seconds": {"type": ["number", "null"]},
            "sentences": {"type": "array"},
            "usage": {"type": ["object", "null"]},
        },
    }
    artifact_schema = {
        "type": "array",
        "items": {"type": "string"},
    }

    resource_profile = ResourceProfile(
        cpu_cores=1, ram_mb=256, vram_mb=0, disk_mb=50, network_required=True
    )
    retry_policy = RetryPolicy(
        max_retries=2,
        backoff_seconds=2.0,
        retryable_errors=["timeout", "rate_limit", "quota exceeded for types: concurrency"],
    )
    idempotency_key_fields = [
        "text", "voice_id", "model_id", "resource_id", "format", "speech_rate",
        "speed", "sample_rate", "language_code", "instructions", "pitch",
        "enable_timestamp", "timestamps", "disable_markdown_filter",
    ]
    side_effects = [
        "writes audio file to output_path",
        "writes Doubao timing metadata JSON next to output_path",
        "calls Volcengine Doubao Speech API",
    ]
    user_visible_verification = [
        "Listen to generated audio for Mandarin naturalness and pacing",
        "Check timestamp JSON before building subtitles",
    ]
    quality_score = 0.88
    latency_p50_seconds = 8.0

    SUBMIT_URL = "https://openspeech.bytedance.com/api/v3/tts/submit"
    QUERY_URL = "https://openspeech.bytedance.com/api/v3/tts/query"
    STREAM_URL = "https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming"
    DEFAULT_RESOURCE_ID = "seed-tts-2.0"
    STREAM_MODEL_ID = "doubao-seed-tts-3.0"
    MODEL_ENV = "DOUBAO_SPEECH_MODEL_ID"
    API_KEY_ENV = "DOUBAO_SPEECH_API_KEY"
    STREAM_API_KEY_ENV = "DOUBAO_SPEECH_3_API_KEY"
    DEFAULT_VOICE_ENV = "DOUBAO_SPEECH_VOICE_TYPE"
    STREAM_VOICE_ENV = "DOUBAO_SPEECH_3_VOICE_ID"

    @classmethod
    def resolve_model(cls, inputs: dict[str, Any]) -> str:
        if inputs.get("model_id"):
            return inputs["model_id"]
        if inputs.get("resource_id"):
            return cls.DEFAULT_RESOURCE_ID
        return os.environ.get(cls.MODEL_ENV) or cls.DEFAULT_RESOURCE_ID

    def get_status(self) -> ToolStatus:
        if any(os.environ.get(env, "").strip() for env in (self.API_KEY_ENV, self.STREAM_API_KEY_ENV)):
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        if self.resolve_model(inputs) == self.STREAM_MODEL_ID:
            # The 3.0 stream does not report usage. Do not reuse the 2.0 rate.
            return 0.0
        # Volcengine bills Doubao Speech 2.0 by characters. Keep this conservative
        # and prefer provider-returned usage when available.
        return round(len(inputs.get("text", "")) * 0.000015, 4)

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        model = self.resolve_model(inputs)
        if model not in {self.STREAM_MODEL_ID, self.DEFAULT_RESOURCE_ID}:
            return ToolResult(success=False, error="Unsupported Doubao speech model_id.")
        streaming = model == self.STREAM_MODEL_ID
        key_env = self.STREAM_API_KEY_ENV if streaming else self.API_KEY_ENV
        voice_env = self.STREAM_VOICE_ENV if streaming else self.DEFAULT_VOICE_ENV
        api_key = os.environ.get(key_env, "").strip()
        if not api_key:
            return ToolResult(success=False, error=f"Set {key_env} in the OpenMontage .env file.")

        voice_id = inputs.get("voice_id") or os.environ.get(voice_env)
        if not voice_id:
            return ToolResult(
                success=False,
                error=(
                    "No Doubao voice_id provided. Pass voice_id or set "
                    f"{voice_env} in the environment."
                ),
            )

        start = time.time()
        try:
            generate = self._generate_streaming if streaming else self._generate
            result = generate(inputs, api_key=api_key, voice_id=voice_id)
        except Exception as exc:
            return ToolResult(success=False, error=f"Doubao TTS failed: {self._safe_error(exc, api_key)}")

        result.duration_seconds = round(time.time() - start, 2)
        if not streaming and not result.cost_usd:
            result.cost_usd = self.estimate_cost(inputs)
        return result

    def _generate_streaming(self, inputs: dict[str, Any], *, api_key: str, voice_id: str) -> ToolResult:
        import requests

        text = inputs["text"]
        if not text.strip() or len(text) > 10_000:
            raise ValueError("Doubao 3.0 requires non-empty text of up to 10,000 characters.")
        fmt = inputs.get("format", "mp3")
        sample_rate = inputs.get("sample_rate", 48000 if fmt == "ogg_opus" else 24000)
        output_path = Path(inputs.get("output_path", f"doubao_tts.{self._extension_for_format(fmt)}"))
        metadata_path = Path(inputs.get("metadata_path") or output_path.with_suffix(output_path.suffix + ".json"))
        if output_path.resolve() == metadata_path.resolve():
            raise ValueError("Audio and timing metadata require different output paths.")
        if fmt == "ogg_opus" and sample_rate != 48000:
            raise ValueError("Doubao 3.0 requires 48,000 Hz for ogg_opus.")
        speed = inputs.get("speed", 1 + inputs.get("speech_rate", 0) / 100)
        if not 0.5 <= speed <= 2.0:
            raise ValueError("Doubao 3.0 speed must be between 0.5 and 2.0.")
        settings = {"speed": speed, "pitch": inputs.get("pitch", 0)}
        if instructions := inputs.get("instructions"):
            settings["instructions"] = [instructions]
        body = {
            "text": text,
            "model_id": self.STREAM_MODEL_ID,
            "language_code": inputs.get("language_code", "auto"),
            "output_format": {"format": fmt, "sample_rate": sample_rate},
            "voice_settings": settings,
            "enable_subtitle": inputs.get("enable_timestamp", inputs.get("timestamps", True)),
        }
        if inputs.get("disable_markdown_filter"):
            body["enable_markdown_filter"] = False

        request_id = str(uuid.uuid4())
        headers = {
            "X-Api-Key": api_key,
            "X-Request-Id": request_id,
            "Content-Type": "application/json",
        }
        url = self.STREAM_URL.format(voice_id=quote(voice_id, safe=""))
        audio = bytearray()
        sentences = []
        task_id = request_id
        closed = False
        with requests.post(
            url, headers=headers, json=body, stream=True,
            timeout=(10, int(inputs.get("timeout_seconds", 300))), allow_redirects=False,
        ) as response:
            if response.status_code != 200:
                payload = self._json_or_raise(response)
                raise RuntimeError(f"HTTP {response.status_code}: {self._stream_error(payload)}")
            for line in response.iter_lines():
                if not line.strip():
                    continue
                event = json.loads(line)
                kind = event.get("event")
                if kind == "ready":
                    task_id = event.get("session_id") or request_id
                elif kind == "audio":
                    audio.extend(base64.b64decode(event["audio"], validate=True))
                elif kind == "alignment" and (words := event.get("words")):
                    sentences.append({
                        "text": event["text"],
                        "startTime": words[0]["startTime"],
                        "endTime": words[-1]["endTime"],
                        "words": words,
                    })
                elif kind == "error":
                    raise RuntimeError(self._stream_error(event))
                elif kind == "final" and event.get("reason") == "TTS_STREAM_FINAL_REASON_CLOSED":
                    closed = True
                    break
        if not closed or not audio:
            raise RuntimeError("Doubao 3.0 returned an incomplete or empty audio stream.")

        output_path.parent.mkdir(parents=True, exist_ok=True)
        metadata_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_bytes(audio)
        duration = len(audio) / (2 * sample_rate) if fmt == "pcm" else self._audio_duration(output_path)
        data = {
            "provider": self.provider,
            "model": self.STREAM_MODEL_ID,
            "voice_id": voice_id,
            "format": fmt,
            "sample_rate": sample_rate,
            "speech_rate": round((speed - 1) * 100),
            "text_length": len(text),
            "task_id": task_id,
            "audio_duration_seconds": round(duration, 2) if duration else None,
            "sentences": sentences,
            "usage": None,
        }
        metadata_path.write_text(json.dumps({"data": data}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        data.update(output=str(output_path), metadata_path=str(metadata_path))
        return ToolResult(
            success=True, data=data, artifacts=[str(output_path), str(metadata_path)],
            model=self.STREAM_MODEL_ID, cost_usd=None,
        )

    @classmethod
    def _stream_error(cls, event: dict[str, Any]) -> str:
        error = event.get("error") or {}
        message = error.get("message", "unknown error")
        return f"code {error.get('code')}: {message}{cls._diagnostic_hint(message)}"

    def _generate(self, inputs: dict[str, Any], *, api_key: str, voice_id: str) -> ToolResult:
        import requests

        text = inputs["text"]
        fmt = inputs.get("format", "mp3")
        resource_id = inputs.get("resource_id", self.DEFAULT_RESOURCE_ID)
        output_path = Path(inputs.get("output_path", f"doubao_tts.{self._extension_for_format(fmt)}"))
        metadata_path = Path(
            inputs.get("metadata_path") or output_path.with_suffix(output_path.suffix + ".json")
        )
        output_path.parent.mkdir(parents=True, exist_ok=True)
        metadata_path.parent.mkdir(parents=True, exist_ok=True)

        req_id = str(uuid.uuid4())
        headers = self._headers(
            api_key=api_key,
            resource_id=resource_id,
            request_id=req_id,
            return_usage=bool(inputs.get("return_usage", True)),
        )
        body = self._submit_body(inputs, voice_id=voice_id, request_id=req_id)

        submit_response = requests.post(self.SUBMIT_URL, headers=headers, json=body, timeout=(10, 60))
        submit_data = self._json_or_raise(submit_response)
        self._raise_for_doubao_error(submit_response.status_code, submit_data)

        task_id = submit_data.get("data", {}).get("task_id")
        if not task_id:
            raise RuntimeError("Doubao submit succeeded but did not return data.task_id")

        query_data = self._poll_query(
            requests_module=requests,
            api_key=api_key,
            resource_id=resource_id,
            task_id=task_id,
            return_usage=bool(inputs.get("return_usage", True)),
            poll_interval=float(inputs.get("poll_interval_seconds", 2.0)),
            timeout_seconds=int(inputs.get("timeout_seconds", 300)),
        )
        data = query_data.get("data", {})
        audio_url = data.get("audio_url")
        if not audio_url:
            raise RuntimeError("Doubao task completed but did not return data.audio_url")

        audio_response = requests.get(audio_url, timeout=(10, 120))
        audio_response.raise_for_status()
        output_path.write_bytes(audio_response.content)
        metadata_path.write_text(json.dumps(query_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        audio_duration = self._audio_duration(output_path)
        usage = data.get("usage")
        cost = self._cost_from_usage(usage) or self.estimate_cost(inputs)

        return ToolResult(
            success=True,
            data={
                "provider": self.provider,
                "model": resource_id,
                "resource_id": resource_id,
                "voice_id": voice_id,
                "format": fmt,
                "sample_rate": inputs.get("sample_rate", 24000),
                "speech_rate": inputs.get("speech_rate", 0),
                "text_length": len(text),
                "task_id": task_id,
                "task_status": data.get("task_status"),
                "req_text_length": data.get("req_text_length"),
                "synthesize_text_length": data.get("synthesize_text_length"),
                "audio_duration_seconds": round(audio_duration, 2) if audio_duration else None,
                "output": str(output_path),
                "metadata_path": str(metadata_path),
                "sentences": data.get("sentences", []),
                "usage": usage,
                "url_expire_time": data.get("url_expire_time"),
            },
            artifacts=[str(output_path), str(metadata_path)],
            cost_usd=cost,
            model=resource_id,
        )

    def _headers(
        self,
        *,
        api_key: str,
        resource_id: str,
        request_id: str,
        return_usage: bool,
    ) -> dict[str, str]:
        headers = {
            "X-Api-Key": api_key,
            "X-Api-Resource-Id": resource_id,
            "X-Api-Request-Id": request_id,
            "Content-Type": "application/json",
        }
        if return_usage:
            headers["X-Control-Require-Usage-Tokens-Return"] = "true"
        return headers

    def _submit_body(self, inputs: dict[str, Any], *, voice_id: str, request_id: str) -> dict[str, Any]:
        audio_params = {
            "format": inputs.get("format", "mp3"),
            "sample_rate": inputs.get("sample_rate", 24000),
            "speech_rate": inputs.get("speech_rate", 0),
            "enable_timestamp": bool(inputs.get("enable_timestamp", True)),
        }
        additions = {
            "disable_markdown_filter": bool(inputs.get("disable_markdown_filter", False)),
        }
        return {
            "user": {"uid": inputs.get("user_id", "openmontage")},
            "unique_id": request_id,
            "req_params": {
                "text": inputs["text"],
                "speaker": voice_id,
                "audio_params": audio_params,
                "additions": json.dumps(additions, ensure_ascii=False),
            },
        }

    def _poll_query(
        self,
        *,
        requests_module: Any,
        api_key: str,
        resource_id: str,
        task_id: str,
        return_usage: bool,
        poll_interval: float,
        timeout_seconds: int,
    ) -> dict[str, Any]:
        deadline = time.time() + timeout_seconds
        while time.time() < deadline:
            time.sleep(poll_interval)
            headers = self._headers(
                api_key=api_key,
                resource_id=resource_id,
                request_id=str(uuid.uuid4()),
                return_usage=return_usage,
            )
            response = requests_module.post(self.QUERY_URL, headers=headers, json={"task_id": task_id}, timeout=(10, 60))
            query_data = self._json_or_raise(response)
            self._raise_for_doubao_error(response.status_code, query_data)
            status = query_data.get("data", {}).get("task_status")
            if status == 2:
                return query_data
            if status == 3:
                raise RuntimeError(f"Doubao task failed: {query_data.get('message', 'unknown error')}")
        raise TimeoutError(f"Doubao task did not finish within {timeout_seconds} seconds")

    @staticmethod
    def _json_or_raise(response: Any) -> dict[str, Any]:
        try:
            return response.json()
        except ValueError as exc:
            raise RuntimeError(f"Non-JSON response from Doubao API: HTTP {response.status_code}") from exc

    def _raise_for_doubao_error(self, http_status: int, payload: dict[str, Any]) -> None:
        code = payload.get("code")
        if http_status < 400 and code == 20000000:
            return
        message = payload.get("message", "unknown error")
        hint = self._diagnostic_hint(message)
        raise RuntimeError(f"HTTP {http_status}, code {code}: {message}{hint}")

    @staticmethod
    def _diagnostic_hint(message: str) -> str:
        lowered = message.lower()
        if "load grant" in lowered or "requested grant not found" in lowered:
            return " (check DOUBAO_SPEECH_API_KEY and use the new-console X-Api-Key flow)"
        if "speaker permission denied" in lowered or "access denied" in lowered:
            return " (check voice_id/DOUBAO_SPEECH_VOICE_TYPE and voice authorization)"
        if "quota exceeded" in lowered:
            return " (check quota, concurrency, or remaining character package)"
        if "unsupported additions explicit language" in lowered:
            return " (do not pass additions.explicit_language for this endpoint)"
        return ""

    @staticmethod
    def _safe_error(exc: Exception, api_key: str) -> str:
        # Avoid ever echoing request headers or secrets in user-visible errors.
        return str(exc).replace(api_key, "[redacted]")

    @staticmethod
    def _extension_for_format(fmt: str) -> str:
        if fmt == "ogg_opus":
            return "ogg"
        if fmt == "pcm":
            return "pcm"
        return "mp3"

    @staticmethod
    def _audio_duration(path: Path) -> float | None:
        try:
            from tools.analysis.audio_probe import probe_duration

            return probe_duration(path)
        except Exception:
            return None

    @staticmethod
    def _cost_from_usage(usage: Any) -> float | None:
        if not isinstance(usage, dict):
            return None
        text_words = usage.get("text_words")
        if not isinstance(text_words, (int, float)):
            return None
        return round(float(text_words) * 0.000015, 4)
