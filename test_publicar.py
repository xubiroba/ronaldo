import unittest

from metricas import calcular, CAMPOS
from publicar import legendas, master, milissegundos, pautas, tempo, textos


class TestPublicacao(unittest.TestCase):
    def test_acervo(self):
        for chave, p in pautas().items():
            with self.subTest(chave=chave):
                videos = [master(c) for c in p["episodios"].split()]
                self.assertTrue(all(v.with_suffix(".jpg").is_file() for v in videos))
                self.assertIn(p["pergunta"], textos(p, videos))
                self.assertTrue(legendas(videos))

    def test_transicoes(self):
        videos = [master(c) for c in ("t05", "h03", "t01")]
        blocos = legendas(videos).strip().split("\n\n")
        for i, video in enumerate(videos):
            for original in legendas([video]).strip().split("\n\n"):
                _, intervalo, fala = original.split("\n", 2)
                inicio, fim = intervalo.split(" --> ")
                _, novo, texto = blocos.pop(0).split("\n", 2)
                self.assertEqual(fala, texto)
                self.assertEqual(novo, " --> ".join(
                    tempo(milissegundos(t) + i * 30000) for t in (inicio, fim)))
        self.assertFalse(blocos)
        self.assertEqual(tempo(60050), "00:01:00,050")

    def test_metricas(self):
        row = dict(zip(CAMPOS, ("Reels", "trampo", "48", "200", "40,5", "3")))
        self.assertEqual(calcular(row, pautas()), ("Reels", 48, 90, .45, "trampo", 200, 15))
        with self.assertRaises(ValueError):
            calcular(dict(row, views="0"), pautas())
