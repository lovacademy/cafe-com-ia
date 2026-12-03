// Google Publisher Center — open access. Shared by every real article route.
export const googleReaderRevenueScripts = [
  {
    src: "https://news.google.com/swg/js/v1/swg-basic.js",
    async: true,
    type: "application/javascript",
  },
  {
    // A single browser document can display several articles via SPA navigation.
    // Do not queue duplicate init calls on hydration or when returning to an article.
    children: `
      if (!self.__cafeSwgBasicInitialized) {
        self.__cafeSwgBasicInitialized = true;
        (self.SWG_BASIC = self.SWG_BASIC || []).push(basicSubscriptions => {
          basicSubscriptions.init({
            type: "NewsArticle",
            isPartOfType: ["Product"],
            isPartOfProductId: "CAowt93NDA:openaccess",
            clientOptions: { theme: "light", lang: "pt-BR" },
          });
        });
      }
    `,
  },
];
