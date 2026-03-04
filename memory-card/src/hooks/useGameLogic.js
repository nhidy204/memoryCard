import { useCallback, useEffect, useState } from "react";

export const useGameLogic = (cardValues) => { //lưu id trạng thái
  const [cards, setCards] = useState([]); //mảng thẻ
  const [flippedCards, setFlippedCards] = useState([]); //lật
  const [matchedCards, setMatchedCards] = useState([]); //khớp
  const [score, setScore] = useState(0); //điểm
  const [moves, setMoves] = useState(0); //lượt
  const [isLocked, setIsLocked] = useState(false); //khóa click khi đang chờ 

  const shuffleArray = (array) => { //hàm xáo 
    const shuffled = [...array]; // sao chép mảng
    for (let i = shuffled.length - 1; i > 0; i--) {  //thuật toán Fisher-Yates shuffle
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];  // hoán đổi
    }
    return shuffled;
  };

  const initializeGame = useCallback(() => { //khởi tạo trò chơi
    //shuffle cards
    const shuffled = shuffleArray(cardValues); //xáo các giá trị thẻ
    const finalCards = shuffled.map((value, index) => ({ //tạo mảng thẻ với trạng thái ban đầu
        
      id: index,
      value,
      isFlipped: false,
      isMatched: false,
    }));

    //reset toàn bộ state 
    setCards(finalCards); 
    setIsLocked(false); 
    setMoves(0); 
    setScore(0); 
    setMatchedCards([]); 
    setFlippedCards([]);
  }, [cardValues]) ;
//gây ra sai effect, gây ra loop -> dùng useRef
  useEffect(() => { //chỉ gọi lần đầu thôi, những lần sau thì tự tạo bằng new game 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    initializeGame();
  }, [initializeGame]);

  const handleCardClick = (card) => {
    if ( 
      card.isFlipped || card.isMatched || isLocked || flippedCards.length === 2
    ) {
      return;
    }

    // Update card flipped state
    const newCards = cards.map((c) => {
      if (c.id === card.id) {
        return { ...c, isFlipped: true };
      } else {
        return c;
      }
    });

    setCards(newCards);

    const newFlippedCards = [...flippedCards, card.id]; 
    setFlippedCards(newFlippedCards);

    // Check for match if two cards are flipped

    if (flippedCards.length === 1) {
      setIsLocked(true);
      const firstCard = cards[flippedCards[0]]; 

      if (firstCard.value === card.value) {
        setTimeout(() => {
          setMatchedCards((prev) => [...prev, firstCard.id, card.id]);
          setScore((prev) => prev + 1);
          setCards((prev) => prev.map((c) => { 
              if (c.id === card.id || c.id === firstCard.id) { 
                return { ...c, isMatched: true };
              } else {
                return c;
              }
            })
          );

          setFlippedCards([]);
          setIsLocked(false);
        }, 500);
      } else {
        // flip back card 1, card 2

        setTimeout(() => {
          const flippedBackCard = newCards.map((c) => {
            if (newFlippedCards.includes(c.id) || c.id === card.id) {
              return { ...c, isFlipped: false };
            } else {
              return c;
            }
          });

          setCards(flippedBackCard);
          setIsLocked(false);
          setFlippedCards([]);
        }, 1000);
      }
      setMoves((prev) => prev + 1);
    }
  };

  const isGameComplete = matchedCards.length === cardValues.length; //

  return { 
    cards,
    score,
    moves,
    isGameComplete,
    initializeGame,
    handleCardClick,
  }; //return tất cả các biến và hàm cần thiết
};