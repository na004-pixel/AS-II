import logging

from google import genai

from config import settings
from tools import tool_registry

logger = logging.getLogger(__name__)

client = genai.Client(api_key=settings.gemini_api_key)


def run_agent(input_text: str, previous_interaction_id: str | None = None) -> tuple[str, str | None]:
    tool_defs = tool_registry.get_definitions()

    interaction = client.interactions.create(
        model=settings.model_name,
        input=input_text,
        previous_interaction_id=previous_interaction_id,
        tools=tool_defs,
    )

    max_turns = 10
    for _ in range(max_turns):
        pending_calls = [
            s for s in interaction.steps if s.type == "function_call"
        ]
        if not pending_calls:
            break

        for step in pending_calls:
            tool_name = step.name
            tool_args = dict(step.arguments) if step.arguments else {}
            call_id = step.id

            logger.info("Tool call: %s(%s)", tool_name, tool_args)

            try:
                result = tool_registry.execute(tool_name, **tool_args)
            except Exception as e:
                logger.exception("Tool %s failed", tool_name)
                result = f"Error: {e}"

            interaction = client.interactions.create(
                model=settings.model_name,
                previous_interaction_id=interaction.id,
                input=[
                    {
                        "type": "function_result",
                        "call_id": call_id,
                        "name": tool_name,
                        "result": [{"type": "text", "text": result}],
                    }
                ],
            )

    output = interaction.output_text or ""
    return output, interaction.id
