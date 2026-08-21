from app.services.ai_service import ask_ai


context = """
Esra Durmaz'ın CV'sinde C#, Java, SQL, JavaScript,
HTML5, CSS, MySQL, PostgreSQL ve Flask bildiği belirtilmektedir.
"""


question = "Esra hangi programlama dillerini biliyor?"


answer = ask_ai(
    question=question,
    context=context
)


print(answer)